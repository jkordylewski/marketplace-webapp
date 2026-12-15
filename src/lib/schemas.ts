import { z } from "zod";

export const signupSchema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters."),
  email: z.string().trim().toLowerCase().pipe(z.email("Enter a valid email address.")),
  password: z
    .string()
    .min(8, "Password must be at least 8 characters.")
    .regex(/[a-zA-Z]/, "Password must contain a letter.")
    .regex(/[0-9]/, "Password must contain a number."),
});

export const loginSchema = z.object({
  email: z.string().trim().toLowerCase().pipe(z.email("Enter a valid email address.")),
  password: z.string().min(1, "Password is required."),
});

export const listingConditions = ["NEW", "LIKE_NEW", "GOOD", "FAIR"] as const;

export const listingCategories = [
  "Furniture",
  "Electronics",
  "Clothing",
  "Vehicles",
  "Free",
  "Other",
] as const;

export const listingSchema = z.object({
  title: z.string().trim().min(3, "Title must be at least 3 characters.").max(120),
  description: z.string().trim().min(10, "Description must be at least 10 characters.").max(4000),
  priceCents: z.coerce
    .number()
    .int("Price must be a whole number of cents.")
    .min(0, "Price can't be negative."),
  category: z.enum(listingCategories, "Pick a category."),
  condition: z.enum(listingConditions, "Pick a condition."),
  location: z.string().trim().min(2, "Location is required.").max(120),
  images: z.array(z.url()).max(6, "Up to 6 images."),
});

export const messageSchema = z.object({
  body: z.string().trim().min(1, "Message can't be empty.").max(2000),
});

export type SignupInput = z.infer<typeof signupSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
export type ListingInput = z.infer<typeof listingSchema>;
export type MessageInput = z.infer<typeof messageSchema>;
