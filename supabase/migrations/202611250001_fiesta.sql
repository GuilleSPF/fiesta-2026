begin;

create table public.fiesta_invitados (
  correo text primary key check (correo = lower(btrim(correo)) and char_length(correo) between 3 and 254)
);

create table public.fiesta_asistencia (
  persona_id uuid primary key references auth.users (id) on delete cascade,
  correo text not null unique check (correo = lower(btrim(correo)) and char_length(correo) between 3 and 254),
  nombre text not null check (nombre = btrim(nombre) and char_length(nombre) between 1 and 80),
  apellido text not null check (apellido = btrim(apellido) and char_length(apellido) between 1 and 80),
  asiste boolean not null,
  actualizado_en timestamptz not null default now()
);

create table public.fiesta_preguntas (
  id integer generated always as identity primary key,
  titulo text not null check (char_length(btrim(titulo)) between 1 and 140),
  detalle text,
  orden integer not null default 0,
  activa boolean not null default true
);

create table public.fiesta_candidatos (
  id integer generated always as identity primary key,
  nombre text not null check (char_length(btrim(nombre)) between 1 and 120),
  foto text unique,
  activo boolean not null default true
);

create table public.fiesta_votos (
  persona_id uuid not null references auth.users (id) on delete cascade,
  pregunta_id integer not null references public.fiesta_preguntas (id),
  candidato_id integer not null references public.fiesta_candidatos (id),
  actualizado_en timestamptz not null default now(),
  primary key (persona_id, pregunta_id)
);

alter table public.fiesta_invitados enable row level security;
alter table public.fiesta_asistencia enable row level security;
alter table public.fiesta_preguntas enable row level security;
alter table public.fiesta_candidatos enable row level security;
alter table public.fiesta_votos enable row level security;

revoke all on table
  public.fiesta_invitados, public.fiesta_asistencia, public.fiesta_preguntas,
  public.fiesta_candidatos, public.fiesta_votos
from public, anon, authenticated;

grant select on public.fiesta_asistencia, public.fiesta_preguntas,
  public.fiesta_candidatos, public.fiesta_votos to authenticated;
grant insert (persona_id, correo, nombre, apellido, asiste),
      update (persona_id, correo, nombre, apellido, asiste)
  on public.fiesta_asistencia to authenticated;
grant insert (persona_id, pregunta_id, candidato_id),
      update (persona_id, pregunta_id, candidato_id)
  on public.fiesta_votos to authenticated;

create function public.fiesta_es_invitado()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select auth.uid() is not null
    and (auth.jwt() ->> 'is_anonymous') is distinct from 'true'
    and exists (
      select 1 from public.fiesta_invitados
      where correo = lower(auth.jwt() ->> 'email')
    );
$$;

revoke all on function public.fiesta_es_invitado() from public, anon, authenticated;
grant execute on function public.fiesta_es_invitado() to authenticated;

create function public.fiesta_marcar_actualizacion()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.actualizado_en := now();
  return new;
end;
$$;

revoke all on function public.fiesta_marcar_actualizacion() from public, anon, authenticated;

create trigger fiesta_asistencia_actualizada
before update on public.fiesta_asistencia
for each row execute function public.fiesta_marcar_actualizacion();

create trigger fiesta_voto_actualizado
before update on public.fiesta_votos
for each row execute function public.fiesta_marcar_actualizacion();

create policy fiesta_consultar_asistencia_propia on public.fiesta_asistencia
for select to authenticated
using (persona_id = (select auth.uid()) and (select public.fiesta_es_invitado()));

create policy fiesta_registrar_asistencia_propia on public.fiesta_asistencia
for insert to authenticated
with check (
  persona_id = (select auth.uid())
  and correo = lower((select auth.jwt()) ->> 'email')
  and (select public.fiesta_es_invitado())
);

create policy fiesta_actualizar_asistencia_propia on public.fiesta_asistencia
for update to authenticated
using (persona_id = (select auth.uid()) and (select public.fiesta_es_invitado()))
with check (
  persona_id = (select auth.uid())
  and correo = lower((select auth.jwt()) ->> 'email')
  and (select public.fiesta_es_invitado())
);

create policy fiesta_ver_preguntas on public.fiesta_preguntas
for select to authenticated
using (activa and (select public.fiesta_es_invitado()));

create policy fiesta_ver_candidatos on public.fiesta_candidatos
for select to authenticated
using (activo and (select public.fiesta_es_invitado()));

create policy fiesta_ver_voto_propio on public.fiesta_votos
for select to authenticated
using (persona_id = (select auth.uid()) and (select public.fiesta_es_invitado()));

create policy fiesta_emitir_voto_propio on public.fiesta_votos
for insert to authenticated
with check (
  persona_id = (select auth.uid())
  and (select public.fiesta_es_invitado())
  and exists (select 1 from public.fiesta_preguntas where id = pregunta_id and activa)
  and exists (select 1 from public.fiesta_candidatos where id = candidato_id and activo)
);

create policy fiesta_cambiar_voto_propio on public.fiesta_votos
for update to authenticated
using (persona_id = (select auth.uid()) and (select public.fiesta_es_invitado()))
with check (
  persona_id = (select auth.uid())
  and (select public.fiesta_es_invitado())
  and exists (select 1 from public.fiesta_preguntas where id = pregunta_id and activa)
  and exists (select 1 from public.fiesta_candidatos where id = candidato_id and activo)
);

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('fiesta-fotos', 'fiesta-fotos', false, 5242880, array['image/jpeg', 'image/png', 'image/webp']);

create policy fiesta_leer_foto_privada on storage.objects
for select to authenticated
using (
  bucket_id = 'fiesta-fotos'
  and (select public.fiesta_es_invitado())
  and exists (
    select 1 from public.fiesta_candidatos
    where activo and foto = storage.objects.name
  )
);

insert into public.fiesta_preguntas (orden, titulo, detalle) values
  (1, '¿Quién es té de manzanilla?', 'No hace nada, pero cae bien.'),
  (2, '¿Quién siempre tiene un meme a mano?', 'Para cualquier reunión, hay un meme.'),
  (3, '¿Quién se merece el premio GPS?', 'Siempre sabe dónde quedó lo que estamos buscando.');

commit;
