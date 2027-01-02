/** Vietnamese names end with the given name: "Bui Ngoc Anh" is called "Ngoc Anh". */
export const shortName = (fullName: string) => fullName.trim().split(/\s+/).slice(-2).join(' ');

/** "+84 912 000 029" and "0912.000.029" are the same number. */
export const plainPhone = (text: string) => text.replace(/\D/g, '').replace(/^84(?=\d{9}$)/, '0');

export const isPhone = (text: string) => /^0\d{9}$/.test(plainPhone(text));

/** "0912 000 029" */
export const phoneText = (phone: string) => phone.replace(/^(\d{4})(\d{3})(\d{3})$/, '$1 $2 $3');
