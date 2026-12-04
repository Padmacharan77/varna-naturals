import { z } from "zod";
import { practitioners } from "./consultation";

export const bookingContactSchema = z.object({
  name: z.string().trim().min(2, "Enter your full name.").max(100)
    .refine((name) => !/[\r\n]/.test(name), "Enter your name on one line."),
  email: z.string().trim().pipe(z.email("Enter a valid email address.").max(254)),
  phone: z.string().max(25).transform((phone) => phone.replace(/[()\s-]/g, ""))
    .pipe(z.string().regex(/^\+?[1-9][0-9]{9,14}$/, "Enter a valid mobile number.")),
  doctor: z.enum(practitioners.map(({ id }) => id), "Choose a practitioner."),
});
