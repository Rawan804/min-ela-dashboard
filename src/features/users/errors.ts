/** An error that belongs to one form field (e.g. e-mail already used). */
export class UserFieldError extends Error {
  field: "email";

  constructor(field: "email", message: string) {
    super(message);
    this.name = "UserFieldError";
    this.field = field;
  }
}
