import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "./app/generated/prisma/client";

const adapter = new PrismaPg({
  connectionString: process.env.DATABASE_URL!,
});

const prisma = new PrismaClient({
  adapter,
});

async function main() {
  // -------------------------
  // Categories
  // -------------------------

  const categories = [
    "Pizza",
    "Burgers",
    "Biryani",
    "Chinese",
    "Drinks",
    "Desserts",
  ];

  for (const name of categories) {
    const existingCategory = await prisma.category.findFirst({
      where: { name },
    });

    if (!existingCategory) {
      await prisma.category.create({
        data: { name },
      });
    }
  }

  // -------------------------
  // Products
  // -------------------------

  const products = [
    {
      name: "Signature Chicken Burger",
      description:
        "Juicy grilled chicken, fresh lettuce and our signature sauce.",
      price: 149,
      category: "Burgers",
      preparationTime: 15,
      image:
        "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?q=80&w=800&auto=format&fit=crop",
    },
    {
      name: "Classic Veg Burger",
      description:
        "Crispy vegetable patty with fresh lettuce, tomato and special sauce.",
      price: 129,
      category: "Burgers",
      preparationTime: 15,
      image:
        "https://images.unsplash.com/photo-1520072959219-c595dc870360?q=80&w=800&auto=format&fit=crop",
    },
    {
      name: "Margherita Pizza",
      description:
        "Wood-fired base, tomato sauce and fresh mozzarella.",
      price: 249,
      category: "Pizza",
      preparationTime: 20,
      image:
        "https://images.unsplash.com/photo-1574071318508-1cdbab80d002?q=80&w=800&auto=format&fit=crop",
    },
    {
      name: "Chicken Pizza",
      description:
        "Loaded with tender chicken, mozzarella and our signature pizza sauce.",
      price: 299,
      category: "Pizza",
      preparationTime: 25,
      image:
        "https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?q=80&w=800&auto=format&fit=crop",
    },
    {
      name: "Chicken Biryani",
      description:
        "Fragrant basmati rice layered with tender spiced chicken.",
      price: 219,
      category: "Biryani",
      preparationTime: 25,
      image:
        "https://images.unsplash.com/photo-1631515243349-e0cb75fb8d3a?q=80&w=800&auto=format&fit=crop",
    },
    {
      name: "Mutton Biryani",
      description:
        "Aromatic basmati rice cooked with tender mutton and traditional spices.",
      price: 299,
      category: "Biryani",
      preparationTime: 30,
      image:
        "https://images.unsplash.com/photo-1701579231307-3b0b0f3b3f7e?q=80&w=800&auto=format&fit=crop",
    },
    {
      name: "Hakka Noodles",
      description:
        "Wok-tossed noodles with crisp vegetables and soy glaze.",
      price: 179,
      category: "Chinese",
      preparationTime: 15,
      image:
        "https://images.unsplash.com/photo-1585032226651-759b368d7246?q=80&w=800&auto=format&fit=crop",
    },
    {
      name: "Chicken Fried Rice",
      description:
        "Wok-fried rice with tender chicken, vegetables and aromatic seasonings.",
      price: 199,
      category: "Chinese",
      preparationTime: 18,
      image:
        "https://images.unsplash.com/photo-1603133872878-684f208fb84b?q=80&w=800&auto=format&fit=crop",
    },
    {
      name: "Mango Lassi",
      description:
        "Chilled yoghurt blended with ripe seasonal mango.",
      price: 89,
      category: "Drinks",
      preparationTime: 5,
      image:
        "https://images.unsplash.com/photo-1553530666-ba11a90bb0ae?q=80&w=800&auto=format&fit=crop",
    },
    {
      name: "Cold Coffee",
      description:
        "Creamy chilled coffee blended with milk and a touch of sweetness.",
      price: 99,
      category: "Drinks",
      preparationTime: 5,
      image:
        "https://images.unsplash.com/photo-1461023058943-07fcbe16d735?q=80&w=800&auto=format&fit=crop",
    },
    {
      name: "Molten Chocolate Cake",
      description:
        "Warm chocolate sponge with a rich flowing centre.",
      price: 129,
      category: "Desserts",
      preparationTime: 10,
      image:
        "https://images.unsplash.com/photo-1606313564200-e75d5e30476c?q=80&w=800&auto=format&fit=crop",
    },
    {
      name: "Chocolate Brownie",
      description:
        "Rich, fudgy chocolate brownie served warm.",
      price: 109,
      category: "Desserts",
      preparationTime: 10,
      image:
        "https://images.unsplash.com/photo-1564355808539-22fda35bed7e?q=80&w=800&auto=format&fit=crop",
    },
  ];

  for (const product of products) {
    const category = await prisma.category.findFirst({
      where: {
        name: product.category,
      },
    });

    if (!category) {
      throw new Error(
        `Category "${product.category}" was not found.`
      );
    }

    const existingProduct = await prisma.product.findFirst({
      where: {
        name: product.name,
      },
    });

    if (!existingProduct) {
      await prisma.product.create({
        data: {
          name: product.name,
          description: product.description,
          price: product.price,
          image: product.image,
          preparationTime: product.preparationTime,
          categoryId: category.id,
          isAvailable: true,
        },
      });
    }
  }

  console.log("Categories and products created successfully.");
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });