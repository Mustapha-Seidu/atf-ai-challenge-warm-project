import * as z from "zod";

export const userSchemaValidate = z.object({
    email: z.string().trim().toLowerCase().pipe(z.email("Enter a valid email")),
    password: z
        .string()
        .min(8, "Minimum characters is 8")
        .max(32, "maximum characters is 32"),
    name: z
        .string()
        .trim()
        .min(0)
        .max(100, "maximum characters is 100")
        .optional(),
});
