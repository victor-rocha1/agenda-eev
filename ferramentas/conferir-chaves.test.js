import { describe, expect, it } from 'vitest';
import { conferirChaves, conferirObrigatorias } from './conferir-chaves';

const jwt = (papel) =>
  ['{"alg":"HS256"}', JSON.stringify({ role: papel }), 'assinatura']
    .map((parte) => Buffer.from(parte).toString('base64url'))
    .join('.');

describe('conferirChaves', () => {
  it('aceita as chaves públicas e valores vazios', () => {
    expect(() =>
      conferirChaves({
        VITE_SUPABASE_URL: 'https://exemplo.supabase.co',
        VITE_SUPABASE_PUBLISHABLE_KEY: 'sb_publishable_teste',
        VITE_ANTIGA: jwt('anon'),
        VITE_VAZIA: '',
      }),
    ).not.toThrow();
  });

  it.each([
    ['nova', 'sb_secret_teste'],
    ['antiga', jwt('service_role')],
  ])('recusa a chave de serviço no formato %s sem mostrar o valor', (_formato, chave) => {
    const conferir = () => conferirChaves({ VITE_CHAVE: chave });
    expect(conferir).toThrow(/VITE_CHAVE/);
    expect(conferir).not.toThrow(chave);
  });
});

it('conferirObrigatorias diz o nome do que falta', () => {
  const completas = {
    VITE_SUPABASE_URL: 'https://exemplo.supabase.co',
    VITE_SUPABASE_PUBLISHABLE_KEY: 'sb_publishable_teste',
  };
  expect(() => conferirObrigatorias(completas)).not.toThrow();
  expect(() => conferirObrigatorias({ ...completas, VITE_SUPABASE_PUBLISHABLE_KEY: '' })).toThrow(
    /^Falta preencher VITE_SUPABASE_PUBLISHABLE_KEY\./,
  );
  expect(() => conferirObrigatorias({})).toThrow(/URL e VITE_SUPABASE_PUBLISHABLE_KEY/);
});
