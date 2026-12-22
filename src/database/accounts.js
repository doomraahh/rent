import { passwordHash } from "../utils/password.js";

export const accountsKey = "coworking.accounts.v1";
export const sessionKey = "coworking.session.v1";

export const demoPassword = "123123";
export const demoAccounts = [
  {
    id: "demo-admin",
    name: "Администратор",
    email: "admin@mail.ru",
    role: "admin",
    salt: "coworking-demo-admin-v1",
    hash: "693bcadbdb01a6ab7ead92a441dcf8eb5838bb0fbe4113e9b870070fe724bca6",
  },
  {
    id: "demo-user",
    name: "Демо-пользователь",
    email: "user@mail.ru",
    role: "user",
    salt: "coworking-demo-user-v1",
    hash: "06f4321a7d16d9c5ed96eb83b12a6cf43e70aa94ecfb9174b2da84637b5594f7",
  },
];

export function readAccounts(storage = localStorage) {
  const raw = storage.getItem(accountsKey);
  const accounts = raw ? JSON.parse(raw) : [];
  if (!Array.isArray(accounts) || !accounts.every(isValidAccount)) {
    throw new Error("Данные аккаунтов повреждены. Восстановите данные браузера.");
  }

  // При смене тестовых данных сохраняем id, роль и связь с прошлыми бронями.
  let changed = false;
  for (const demo of demoAccounts) {
    const emailTaken = accounts.some(
      (account) => account.email === demo.email && account.id !== demo.id,
    );
    if (emailTaken) continue;

    const saved = accounts.find((account) => account.id === demo.id);
    if (!saved) {
      accounts.push({ ...demo });
      changed = true;
    } else if (saved.email !== demo.email || saved.hash !== demo.hash) {
      saved.email = demo.email;
      saved.salt = demo.salt;
      saved.hash = demo.hash;
      changed = true;
    }
  }
  if (changed) storage.setItem(accountsKey, JSON.stringify(accounts));
  return accounts;
}

function isValidAccount(account) {
  return (
    account &&
    typeof account.id === "string" &&
    typeof account.email === "string" &&
    typeof account.name === "string" &&
    ["admin", "user"].includes(account.role) &&
    typeof account.hash === "string" &&
    typeof account.salt === "string"
  );
}

export function validateRegistration({
  name,
  lastName,
  email,
  password,
  confirm,
}) {
  if (!name.trim() || name.trim().length > 80)
    return "Укажите имя длиной до 80 символов";
  if (
    typeof lastName !== "string" ||
    !lastName.trim() ||
    lastName.trim().length > 80
  )
    return "Укажите фамилию длиной до 80 символов";
  if (
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()) ||
    email.trim().length > 254
  )
    return "Укажите корректный email";
  if (password.length < 8 || password.length > 128)
    return "Пароль должен содержать от 8 до 128 символов";
  if (password !== confirm) return "Пароли не совпадают";
  return "";
}

export async function registerAccount(input, storage = localStorage) {
  const error = validateRegistration(input);
  if (error) throw new Error(error);
  const email = input.email.trim().toLowerCase();
  const firstName = input.name.trim();
  const lastName = input.lastName.trim();
  const salt = crypto.randomUUID();
  const hash = await passwordHash(input.password, salt);
  const accounts = readAccounts(storage);
  if (accounts.some((a) => a.email === email))
    throw new Error("Этот email уже зарегистрирован");
  const account = {
    id: crypto.randomUUID(),
    name: `${firstName} ${lastName}`,
    firstName,
    lastName,
    email,
    role: "user",
    salt,
    hash,
    createdAt: new Date().toISOString(),
  };
  storage.setItem(accountsKey, JSON.stringify([...accounts, account]));
  return account;
}

export async function loginAccount(email, password, storage = localStorage) {
  const address = email.trim().toLowerCase();
  const account = readAccounts(storage).find((item) => item.email === address);
  if (!account) throw new Error("Неверный email или пароль");

  const hash = await passwordHash(password, account.salt);
  if (hash !== account.hash) {
    throw new Error("Неверный email или пароль");
  }
  return account;
}

export function changeRole(accounts, id, role, actorId) {
  if (accounts.find((a) => a.id === actorId)?.role !== "admin")
    throw new Error("Доступ только для администратора");
  if (!["admin", "user"].includes(role)) throw new Error("Неизвестная роль");
  const target = accounts.find((a) => a.id === id);
  if (!target) throw new Error("Пользователь не найден");
  if (id === actorId && role !== "admin")
    throw new Error("Нельзя снять с себя права администратора");
  return accounts.map((a) => (a.id === id ? { ...a, role } : a));
}
