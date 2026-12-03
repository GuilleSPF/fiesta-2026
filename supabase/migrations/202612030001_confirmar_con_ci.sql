begin;

-- Confirmation with the CI alone: one shared link for everybody.
-- Each CI is still one row of fiesta_privada.lista, so it can confirm many times but vote only once.
create function public.fiesta_confirmar_ci(p_ci text)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  invitado fiesta_privada.lista%rowtype;
  boleto text;
begin
  select * into invitado from fiesta_privada.lista
    where ci_hash = fiesta_privada.clave_ci(p_ci)
    for update;
  if not found then return jsonb_build_object('estado','invalido'); end if;
  if invitado.voto_emitido then return jsonb_build_object('estado','enviado'); end if;
  -- Stable for this CI, so a dropped response or another device can resume the same ballot.
  select encode(sha256(convert_to('boleta-ci:' || encode(invitado.ci_hash,'hex') || ':' || sal::text, 'UTF8')), 'hex')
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

revoke all on function public.fiesta_confirmar_ci(text) from public, anon, authenticated;
grant execute on function public.fiesta_confirmar_ci(text) to service_role;
-- fiesta_privada.invitar still loads the list; the pass it returns is no longer needed.

commit;
