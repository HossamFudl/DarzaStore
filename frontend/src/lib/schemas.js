import { z } from "zod";

// The same limits as the API, so people see the error before the request.
export const addressSchema = z.object({
  fullName: z.string().trim().min(2, "Enter your full name").max(100, "Use at most 100 characters"),
  phone: z.string().trim().regex(/^\+?[0-9 ]{7,20}$/, "Use 7 to 20 digits, like +20 100 000 0000"),
  city: z.string().trim().min(2, "Enter your city").max(60, "Use at most 60 characters"),
  street: z.string().trim().min(5, "Enter your street and building").max(200, "Use at most 200 characters"),
});

export const loginSchema = z.object({
  email: z.string().trim().email("Enter a valid email"),
  password: z.string().min(1, "Enter your password"),
});

export const registerSchema = z.object({
  name: z.string().trim().min(2, "Enter your name").max(60, "Use at most 60 characters"),
  email: z.string().trim().email("Enter a valid email"),
  password: z.string().min(8, "Use at least 8 characters").max(72, "Use at most 72 characters"),
});

export const productSchema = z.object({
  name: z.string().trim().min(2, "Enter a name").max(100, "Use at most 100 characters"),
  description: z.string().trim().max(2000, "Use at most 2000 characters").optional(),
  color: z.string().trim().min(2, "Enter a colour").max(30, "Use at most 30 characters"),
  price: z.coerce.number({ message: "Enter a price" }).min(0.01, "The price must be more than 0").max(1_000_000, "That is too high"),
  imageUrl: z.string().trim().regex(/^$|^(https:\/\/|\/(?!\/))/, "Start with https:// or /").optional(),
  category: z.string().min(1, "Choose a category"),
  sizes: z
    .array(z.object({ size: z.string(), stock: z.coerce.number({ message: "Enter a number" }).int("Whole numbers only").min(0, "0 or more").max(100000) }))
    .min(1, "Add at least one size"),
});
