async function publicationRoutes(fastify, opts) {
  fastify.get("/publications", async (request, reply) => {
    // Ambil query params dan konversi ke Number
    const q = request.query.q || "";
    const page = Number(request.query.page) || 1;
    const limit = Number(request.query.limit) || 5;
    const sort = request.query.sort;

    const Publication = fastify.mongoose.model("Publication");

    // Build query
    const query = q
      ? { title: { $regex: q, $options: "i" } }
      : {};

    const skip = (page - 1) * limit;

    // Ambil data dari MongoDB
    const data = await Publication.find(query)
      .sort(sort === "cited" ? { cited: -1 } : { title: 1 })
      .skip(skip)
      .limit(limit);

    const total = await Publication.countDocuments(query);

    return {
      data,
      meta: {
        current_page: page,
        total_pages: Math.ceil(total / limit),
        total,
      },
    };
  });
}

module.exports = publicationRoutes;
