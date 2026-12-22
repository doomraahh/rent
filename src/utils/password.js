// При входе вычисляем хеш с той же солью, что и при регистрации.
export async function passwordHash(password, salt) {
  const encoder = new TextEncoder();
  const key = await crypto.subtle.importKey(
    "raw",
    encoder.encode(password),
    "PBKDF2",
    false,
    ["deriveBits"],
  );
  const bits = await crypto.subtle.deriveBits(
    {
      name: "PBKDF2",
      salt: encoder.encode(salt),
      iterations: 210000,
      hash: "SHA-256",
    },
    key,
    256,
  );

  // Для сохранения в JSON записываем каждый байт двумя символами.
  let hash = "";
  for (const byte of new Uint8Array(bits)) {
    hash += byte.toString(16).padStart(2, "0");
  }
  return hash;
}
