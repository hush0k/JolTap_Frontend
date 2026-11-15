// Ограничения длины: email по RFC 5321, пароль — как в правилах бэкенда (8–72)
export const EMAIL_MAX_LENGTH = 254
// Никнейм, имя и фамилия необязательны, но если введены — не короче 2 символов (как на бэкенде)
export const NAME_MIN_LENGTH = 2
export const NAME_MAX_LENGTH = 50
export const NICKNAME_MAX_LENGTH = 30
export const PASSWORD_MIN_LENGTH = 8
export const PASSWORD_MAX_LENGTH = 72
