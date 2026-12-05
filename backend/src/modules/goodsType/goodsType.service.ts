import { prisma } from "../../config/prisma";

type GoodsTypeInput = {
  code: string;
  label: string;
  hsCodeCode: string;
};

type GetGoodsTypesParams = {
  page?: number;
  limit?: number;
  search?: string;
};

export async function getGoodsTypes({
  page = 1,
  limit = 10,
  search = "",
}: GetGoodsTypesParams = {}) {
  const skip = (page - 1) * limit;
  const keyword = search.trim();

  const where = keyword
    ? {
        OR: [
          {
            code: {
              contains: keyword,
              mode: "insensitive" as const,
            },
          },
          {
            label: {
              contains: keyword,
              mode: "insensitive" as const,
            },
          },
          {
            hsCode: {
              is: {
                code: {
                  contains: keyword,
                  mode: "insensitive" as const,
                },
              },
            },
          },
          {
            hsCode: {
              is: {
                label: {
                  contains: keyword,
                  mode: "insensitive" as const,
                },
              },
            },
          },
        ],
      }
    : undefined;

  const [data, total] = await prisma.$transaction([
    prisma.goodsType.findMany({
      where,
      include: {
        hsCode: true,
      },
      orderBy: { code: "asc" },
      skip,
      take: limit,
    }),
    prisma.goodsType.count({ where }),
  ]);

  return {
    data,
    meta: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  };
}

export async function getGoodsTypeByCode(code: string) {
  return prisma.goodsType.findUnique({
    where: { code },
    include: {
      hsCode: true,
    },
  });
}

export async function upsertGoodsType(data: GoodsTypeInput) {
  const { code, label, hsCodeCode } = data;

  return prisma.goodsType.upsert({
    where: { code },
    update: {
      label,
      hsCode: {
        connect: { code: hsCodeCode },
      },
    },
    create: {
      code,
      label,
      hsCode: {
        connect: { code: hsCodeCode },
      },
    },
    include: {
      hsCode: true,
    },
  });
}

export async function deleteGoodsType(code: string) {
  return prisma.goodsType.delete({
    where: { code },
  });
}
