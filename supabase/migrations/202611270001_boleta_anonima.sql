begin;

-- Retire the email-based client. Preserve any historical identified ballots.
revoke all on public.fiesta_asistencia, public.fiesta_votos, public.fiesta_candidatos,
  public.fiesta_invitados, public.fiesta_preguntas from public, anon, authenticated;
revoke insert (persona_id, correo, nombre, apellido, asiste), update (persona_id, correo, nombre, apellido, asiste)
  on public.fiesta_asistencia from authenticated;
revoke insert (persona_id, pregunta_id, candidato_id), update (persona_id, pregunta_id, candidato_id)
  on public.fiesta_votos from authenticated;
revoke execute on function public.fiesta_es_invitado() from authenticated;
drop policy if exists fiesta_leer_foto_privada on storage.objects;

create schema fiesta_privada;
revoke all on schema fiesta_privada from public, anon, authenticated;
create table fiesta_privada.secreto (
  unico boolean primary key default true check (unico),
  sal uuid not null default gen_random_uuid()
);
insert into fiesta_privada.secreto default values;

create table fiesta_privada.lista (
  ci_hash bytea primary key,
  nombre text not null check (btrim(nombre) <> ''),
  apellido text not null check (btrim(apellido) <> ''),
  pase_hash bytea not null unique,
  confirmado boolean not null default false,
  voto_emitido boolean not null default false,
  boleto_hash bytea unique
);

create table fiesta_privada.recuento (
  pregunta_id integer references public.fiesta_preguntas not null,
  candidato_id integer references public.fiesta_candidatos not null,
  cantidad integer not null check (cantidad > 0),
  primary key (pregunta_id, candidato_id)
);

create function fiesta_privada.clave_ci(documento text) returns bytea
language plpgsql stable set search_path = '' as $$
declare
  ci text := regexp_replace(btrim(documento), '[.[:space:]]', '', 'g');
begin
  if ci is null or ci !~ '^[0-9]{1,12}$' then return null; end if;
  ci := ltrim(ci, '0');
  if ci = '' then return null; end if;
  return (select sha256(convert_to(ci || ':' || sal::text, 'UTF8')) from fiesta_privada.secreto);
end;
$$;

-- Administrative use only. Reissuing a pass keeps the same participation state.
create function fiesta_privada.invitar(documento text, nombres text, apellidos text)
returns uuid language plpgsql set search_path = '' as $$
declare
  pase uuid := gen_random_uuid();
  clave bytea := fiesta_privada.clave_ci(documento);
begin
  if clave is null then raise exception 'CI no válida'; end if;
  insert into fiesta_privada.lista(ci_hash, nombre, apellido, pase_hash)
  values (clave, btrim(nombres), btrim(apellidos), sha256(uuid_send(pase)))
  on conflict (ci_hash) do update set nombre=excluded.nombre, apellido=excluded.apellido,
    pase_hash=excluded.pase_hash, boleto_hash=null;
  return pase;
end;
$$;

create function public.fiesta_confirmar(p_ci text, p_pase uuid)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  invitado fiesta_privada.lista%rowtype;
  boleto text;
begin
  select * into invitado from fiesta_privada.lista
    where ci_hash = fiesta_privada.clave_ci(p_ci) and pase_hash = sha256(uuid_send(p_pase))
    for update;
  if not found then return jsonb_build_object('estado','invalido'); end if;
  if invitado.voto_emitido then return jsonb_build_object('estado','enviado'); end if;
  -- Stable for this invitation, so a dropped response or another device can resume.
  select encode(sha256(convert_to('boleta:' || p_pase::text || ':' || sal::text, 'UTF8')), 'hex')
    into boleto from fiesta_privada.secreto;
  update fiesta_privada.lista set confirmado=true, boleto_hash=sha256(convert_to(boleto,'UTF8'))
    where ci_hash=invitado.ci_hash;
  return jsonb_build_object('estado','confirmado','boleto',boleto,
    'preguntas',coalesce((select jsonb_agg(jsonb_build_object('id',id,'titulo',titulo,'detalle',detalle) order by orden,id)
      from public.fiesta_preguntas where activa),'[]'::jsonb),
    'candidatos',coalesce((select jsonb_agg(jsonb_build_object('id',id,'nombre',nombre,'foto',foto) order by nombre,id)
      from public.fiesta_candidatos where activo),'[]'::jsonb));
end;
$$;

create function public.fiesta_depositar(p_boleto text, p_elecciones jsonb)
returns text language plpgsql security definer set search_path = '' as $$
declare
  invitado fiesta_privada.lista%rowtype;
  total integer;
  insertadas integer;
begin
  select * into invitado from fiesta_privada.lista
    where confirmado and boleto_hash=sha256(convert_to(p_boleto,'UTF8')) for update;
  if not found then return 'invalido'; end if;
  if invitado.voto_emitido then return 'enviado'; end if;
  if p_elecciones is null or jsonb_typeof(p_elecciones) <> 'object' then return 'revisar'; end if;
  lock table public.fiesta_preguntas, public.fiesta_candidatos in share mode;
  select count(*) into total from public.fiesta_preguntas where activa;
  if total=0 or total <> (select count(*) from jsonb_each(p_elecciones)) then return 'revisar'; end if;
  begin
    insert into fiesta_privada.recuento(pregunta_id,candidato_id,cantidad)
    select p.id,c.id,1 from jsonb_each(p_elecciones) e
      join public.fiesta_preguntas p on p.id::text=e.key and p.activa
      join public.fiesta_candidatos c on to_jsonb(c.id)=e.value and c.activo
      order by p.id,c.id
    on conflict (pregunta_id,candidato_id) do update set cantidad=fiesta_privada.recuento.cantidad+1;
    get diagnostics insertadas = row_count;
    if insertadas <> total then raise exception using errcode='FV001'; end if;
    update fiesta_privada.lista set voto_emitido=true where ci_hash=invitado.ci_hash;
  exception when sqlstate 'FV001' then return 'revisar';
  end;
  return 'enviado';
end;
$$;

revoke all on all functions in schema fiesta_privada from public, anon, authenticated;
revoke all on function public.fiesta_confirmar(text,uuid), public.fiesta_depositar(text,jsonb)
  from public, anon, authenticated;
grant execute on function public.fiesta_confirmar(text,uuid), public.fiesta_depositar(text,jsonb) to service_role;
commit;
