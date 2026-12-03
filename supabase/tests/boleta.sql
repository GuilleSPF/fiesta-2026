-- Run against a local test project after both migrations.
begin;
do $test$
declare
  pase uuid := fiesta_privada.invitar('01.234.567','Persona','Prueba');
  entrada jsonb;
  elecciones jsonb;
  primera text;
  opcion int;
  antes bigint;
  total int;
begin
  if has_function_privilege('anon','public.fiesta_depositar(text,jsonb)','execute') or
     has_schema_privilege('authenticated','fiesta_privada','usage') then
    raise exception 'Permisos privados incorrectos';
  end if;
  if public.fiesta_confirmar('888',pase)->>'estado' <> 'invalido' or
     public.fiesta_confirmar('1234567',gen_random_uuid())->>'estado' <> 'invalido' then
    raise exception 'La entrada debe requerir ambos datos';
  end if;
  entrada := public.fiesta_confirmar('1.234.567',pase);
  if entrada->>'estado' <> 'confirmado' or
     entrada->>'boleto' is distinct from public.fiesta_confirmar('1234567',pase)->>'boleto' then
    raise exception 'La confirmación debe poder retomarse';
  end if;
  insert into public.fiesta_candidatos(nombre) values('Foto de prueba') returning id into opcion;
  select jsonb_object_agg(id::text,opcion),count(*),min(id)::text into elecciones,total,primera
    from public.fiesta_preguntas where activa;
  select coalesce(sum(cantidad),0) into antes from fiesta_privada.recuento;
  if public.fiesta_depositar('ajeno',elecciones) <> 'invalido' or
     public.fiesta_depositar(entrada->>'boleto',elecciones - primera) <> 'revisar' or
     public.fiesta_depositar(entrada->>'boleto',elecciones || jsonb_build_object(primera,-1)) <> 'revisar' or
     (select coalesce(sum(cantidad),0) from fiesta_privada.recuento) <> antes then
    raise exception 'Una boleta inválida no puede modificar totales';
  end if;
  perform public.fiesta_depositar(entrada->>'boleto',elecciones);
  perform public.fiesta_depositar(entrada->>'boleto',elecciones);
  if (select coalesce(sum(cantidad),0) from fiesta_privada.recuento) <> antes + total or
     public.fiesta_confirmar('1234567',pase)->>'estado' <> 'enviado' then
    raise exception 'El reintento debe contar una sola vez';
  end if;
  pase := fiesta_privada.invitar('1234567','Persona','Prueba');
  if public.fiesta_confirmar('1234567',pase)->>'estado' <> 'enviado' then
    raise exception 'Reemitir el pase no debe habilitar otro voto';
  end if;
end;
$test$;
rollback;
