import nc from "next-connect";
import User from "../../../models/User";
import Product from "../../../models/Product";
import Category from "../../../models/Category";
import db from "../../../utils/db";
import auth from "../../../middleware/auth";

const handler = nc().use(auth);

async function getPopulatedWishlist(userId) {
  const user = await User.findById(userId)
    .populate({
      path: "wishlist.product",
      model: Product,
      populate: { path: "category", model: Category },
    })
    .lean();

  if (!user) return { wishlist: [], wishlistBoards: [] };

  const wishlist = (user.wishlist || []).filter((item) => item.product);
  const wishlistBoards = user.wishlistBoards || [];
  return { wishlist, wishlistBoards };
}

// GET /api/user/wishlist -> fetch populated wishlist + boards
handler.get(async (req, res) => {
  try {
    await db.connectDb();
    const data = await getPopulatedWishlist(req.user);
    return res.status(200).json(data);
  } catch (error) {
    console.log(error);
    return res.status(500).json({ message: error.message });
  }
});

// PUT /api/user/wishlist -> add product to wishlist
handler.put(async (req, res) => {
  try {
    await db.connectDb();
    const { product_id, style = "0", size = "" } = req.body;
    const styleStr = String(style ?? "0");
    const user = await User.findById(req.user);
    if (!user) {
      return res.status(404).json({ message: "User not found." });
    }
    const exist = (user.wishlist || []).find(
      (x) =>
        x.product?.toString() === String(product_id) &&
        String(x.style ?? "0") === styleStr
    );
    if (exist) {
      return res
        .status(400)
        .json({ message: "Product already exists in your wishlist." });
    }
    await user.updateOne({
      $push: {
        wishlist: {
          product: product_id,
          style: styleStr,
          size: size || "",
          addedAt: new Date(),
        },
      },
    });
    const data = await getPopulatedWishlist(req.user);
    return res.status(200).json({
      message: "Product successfully added to your wishlist.",
      ...data,
    });
  } catch (error) {
    console.log(error);
    return res.status(500).json({ message: error.message });
  }
});

// DELETE /api/user/wishlist -> remove one item or bulk items
handler.delete(async (req, res) => {
  try {
    await db.connectDb();
    const { product_id, style, items } = req.body || {};
    const user = await User.findById(req.user);
    if (!user) {
      return res.status(404).json({ message: "User not found." });
    }

    const targets = Array.isArray(items) && items.length
      ? items.map((it) => ({
          product_id: String(it.product_id),
          style: it.style !== undefined ? String(it.style) : null,
        }))
      : product_id
      ? [
          {
            product_id: String(product_id),
            style: style !== undefined ? String(style) : null,
          },
        ]
      : [];

    if (!targets.length) {
      return res.status(400).json({ message: "No wishlist item specified." });
    }

    const matchesTarget = (entry) => {
      const pid = entry.product?.toString();
      const st = String(entry.style ?? "0");
      return targets.some(
        (t) => t.product_id === pid && (t.style === null || t.style === st)
      );
    };

    user.wishlist = (user.wishlist || []).filter((x) => !matchesTarget(x));
    user.wishlistBoards = (user.wishlistBoards || []).map((board) => ({
      ...board.toObject(),
      items: (board.items || []).filter((x) => !matchesTarget(x)),
    }));
    await user.save();

    const data = await getPopulatedWishlist(req.user);
    return res.status(200).json({
      message:
        targets.length > 1
          ? `${targets.length} items removed from your wishlist.`
          : "Product removed from your wishlist.",
      ...data,
    });
  } catch (error) {
    console.log(error);
    return res.status(500).json({ message: error.message });
  }
});

// POST /api/user/wishlist -> manage wishlist boards
handler.post(async (req, res) => {
  try {
    await db.connectDb();
    const { action, name, boardId, items = [] } = req.body || {};
    const user = await User.findById(req.user);
    if (!user) {
      return res.status(404).json({ message: "User not found." });
    }

    if (action === "createBoard") {
      const trimmed = (name || "").trim();
      if (!trimmed) {
        return res.status(400).json({ message: "Board name is required." });
      }
      const duplicate = (user.wishlistBoards || []).find(
        (b) => b.name.toLowerCase() === trimmed.toLowerCase()
      );
      if (duplicate) {
        return res
          .status(400)
          .json({ message: "A board with this name already exists." });
      }
      user.wishlistBoards = user.wishlistBoards || [];
      user.wishlistBoards.push({
        name: trimmed,
        items: items.map((it) => ({
          product: it.product_id,
          style: String(it.style ?? "0"),
        })),
        createdAt: new Date(),
      });
      await user.save();
      const data = await getPopulatedWishlist(req.user);
      return res.status(200).json({
        message: `Board "${trimmed}" created.`,
        ...data,
      });
    }

    if (action === "deleteBoard") {
      user.wishlistBoards = (user.wishlistBoards || []).filter(
        (b) => b._id.toString() !== String(boardId)
      );
      await user.save();
      const data = await getPopulatedWishlist(req.user);
      return res.status(200).json({
        message: "Board deleted.",
        ...data,
      });
    }

    if (action === "addToBoard") {
      const board = (user.wishlistBoards || []).find(
        (b) => b._id.toString() === String(boardId)
      );
      if (!board) {
        return res.status(404).json({ message: "Board not found." });
      }
      for (const it of items) {
        const pid = String(it.product_id);
        const st = String(it.style ?? "0");
        const exists = (board.items || []).some(
          (x) => x.product?.toString() === pid && String(x.style ?? "0") === st
        );
        if (!exists) {
          board.items.push({ product: it.product_id, style: st });
        }
      }
      await user.save();
      const data = await getPopulatedWishlist(req.user);
      return res.status(200).json({
        message: `Added to "${board.name}".`,
        ...data,
      });
    }

    if (action === "removeFromBoard") {
      const board = (user.wishlistBoards || []).find(
        (b) => b._id.toString() === String(boardId)
      );
      if (!board) {
        return res.status(404).json({ message: "Board not found." });
      }
      board.items = (board.items || []).filter(
        (x) =>
          !items.some(
            (it) =>
              x.product?.toString() === String(it.product_id) &&
              String(x.style ?? "0") === String(it.style ?? "0")
          )
      );
      await user.save();
      const data = await getPopulatedWishlist(req.user);
      return res.status(200).json({
        message: `Removed from "${board.name}".`,
        ...data,
      });
    }

    return res.status(400).json({ message: "Invalid wishlist action." });
  } catch (error) {
    console.log(error);
    return res.status(500).json({ message: error.message });
  }
});

export default handler;
