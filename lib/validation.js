// lib/validation.js: cleans and checks the form fields.
// toWellFormed: cutting text can split an emoji in half, which Postgres would refuse.
const cut = (v, max) => v.trim().slice(0, max).toWellFormed();
const clean = (v, max) => cut(String(v ?? '').replace(/[\u0000-\u001f]+/g, ' '), max);
const cleanLong = (v, max) => cut(String(v ?? '').replace(/[\u0000-\u0008\u000b-\u001f]+/g, ''), max); // keeps tabs and new lines

export function validate(body) {
  const d = { name: clean(body.name, 80), business: clean(body.business, 120), phone: clean(body.phone, 20), email: clean(body.email, 120),
    industry: clean(body.industry, 60), message: cleanLong(body.message, 1500), page: clean(body.page, 200) };
  if (d.name.length < 2) return { error: 'Please add your name.' };
  if (d.phone.replace(/\D/g, '').length < 8) return { error: 'Please add a valid phone number.' };
  if (d.email && !/^\S+@\S+\.\S+$/.test(d.email)) return { error: 'Please check the email address.' };
  return { lead: d };
}
