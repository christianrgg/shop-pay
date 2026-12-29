import { useMemo, useState } from "react";
import { getSession } from "next-auth/react";
import Head from "next/head";
import Link from "next/link";
import axios from "axios";
import { useDispatch, useSelector } from "react-redux";
import { toast } from "react-toastify";
import {
  AiFillHeart,
  AiOutlineClose,
  AiOutlineDelete,
  AiOutlineHeart,
  AiOutlinePlus,
} from "react-icons/ai";
import { BsBag, BsBagCheck, BsHeart, BsStars } from "react-icons/bs";
import Layout from "../../components/profile/layout";
import User from "../../models/User";
import Product from "../../models/Product";
import Category from "../../models/Category";
import db from "../../utils/db";
import { addToCart, updateCart } from "../../store/cartSlice";
import styles from "../../styles/wishlist.module.scss";

function getWishlistItemView(entry) {
  const product = entry?.product;
  if (!product) return null;
  const styleIdx = Number(entry.style) || 0;
  const subProduct =
    product.subProducts?.[styleIdx] || product.subProducts?.[0];
  if (!subProduct) return null;

  const sizes = subProduct.sizes || [];
  const chosenSizeObj =
    sizes.find((s) => s.size === entry.size) || sizes[0] || {};
  const sizeIndex = Math.max(
    0,
    sizes.findIndex((s) => s.size === chosenSizeObj.size)
  );
  const originalPrice = Number(chosenSizeObj.price || 0);
  const discount = Number(subProduct.discount || 0);
  const finalPrice =
    discount > 0
      ? Number((originalPrice * (1 - discount / 100)).toFixed(2))
      : originalPrice;
  const savings = Number((originalPrice - finalPrice).toFixed(2));
  const totalQty = sizes.reduce((sum, s) => sum + Number(s.qty || 0), 0);
  const image =
    subProduct.images?.[0]?.url ||
    subProduct.color?.image ||
    "/images/no_image.png";

  return {
    key: `${product._id}_${styleIdx}`,
    productId: product._id,
    slug: product.slug,
    name: product.name,
    brand: product.brand || "",
    categoryId: product.category?._id || "",
    categoryName: product.category?.name || "Other",
    styleIdx,
    sizeIdx: sizeIndex,
    sizeLabel: chosenSizeObj.size || "One Size",
    image,
    originalPrice,
    finalPrice,
    discount,
    savings,
    totalQty,
    sold: Number(subProduct.sold || 0),
    rating: Number(product.rating || 0),
    shipping: Number(product.shipping || 0),
    addedAt: entry.addedAt ? new Date(entry.addedAt).getTime() : 0,
  };
}

export default function WishlistPage({
  user,
  tab,
  initialWishlist,
  initialBoards,
  recommendations,
}) {
  const dispatch = useDispatch();
  const { cart } = useSelector((state) => ({ ...state }));

  const [wishlist, setWishlist] = useState(initialWishlist || []);
  const [boards, setBoards] = useState(initialBoards || []);
  const [activeTab, setActiveTab] = useState("items");
  const [activeBoardId, setActiveBoardId] = useState(null);
  const [newBoardName, setNewBoardName] = useState("");
  const [showClubBanner, setShowClubBanner] = useState(true);

  // Filters & sorting
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [sortBy, setSortBy] = useState("recent");
  const [priceCap, setPriceCap] = useState(false);
  const [lowStockOnly, setLowStockOnly] = useState(false);
  const [inStockOnly, setInStockOnly] = useState(false);
  const [onSaleOnly, setOnSaleOnly] = useState(false);

  // Bulk select mode
  const [selectMode, setSelectMode] = useState(false);
  const [selectedKeys, setSelectedKeys] = useState([]);
  const [targetBoardId, setTargetBoardId] = useState("");
  const [busy, setBusy] = useState(false);

  const items = useMemo(
    () => wishlist.map(getWishlistItemView).filter(Boolean),
    [wishlist]
  );

  const savedProductIds = useMemo(
    () => new Set(items.map((it) => it.productId)),
    [items]
  );

  const categoriesInWishlist = useMemo(() => {
    const map = new Map();
    for (const it of items) {
      if (it.categoryId) {
        const prev = map.get(it.categoryId) || {
          id: it.categoryId,
          name: it.categoryName,
          count: 0,
        };
        prev.count += 1;
        map.set(it.categoryId, prev);
      }
    }
    return Array.from(map.values()).sort((a, b) =>
      a.name.localeCompare(b.name)
    );
  }, [items]);

  const activeBoard = useMemo(
    () => boards.find((b) => b._id === activeBoardId) || null,
    [boards, activeBoardId]
  );

  const filteredItems = useMemo(() => {
    let list = [...items];

    if (activeTab === "boards" && activeBoard) {
      const boardKeys = new Set(
        (activeBoard.items || []).map(
          (bi) => `${bi.product}_${Number(bi.style) || 0}`
        )
      );
      list = list.filter((it) => boardKeys.has(it.key));
    }

    if (categoryFilter !== "all") {
      list = list.filter((it) => it.categoryId === categoryFilter);
    }

    if (statusFilter === "in_stock") {
      list = list.filter((it) => it.totalQty > 0);
    } else if (statusFilter === "low_stock") {
      list = list.filter((it) => it.totalQty > 0 && it.totalQty <= 15);
    } else if (statusFilter === "out_of_stock") {
      list = list.filter((it) => it.totalQty <= 0);
    } else if (statusFilter === "on_sale") {
      list = list.filter((it) => it.discount > 0);
    }

    if (priceCap) list = list.filter((it) => it.finalPrice <= 50);
    if (lowStockOnly)
      list = list.filter((it) => it.totalQty > 0 && it.totalQty <= 15);
    if (inStockOnly) list = list.filter((it) => it.totalQty > 0);
    if (onSaleOnly) list = list.filter((it) => it.discount > 0);

    if (sortBy === "recent") {
      list.sort((a, b) => b.addedAt - a.addedAt);
    } else if (sortBy === "price_asc") {
      list.sort((a, b) => a.finalPrice - b.finalPrice);
    } else if (sortBy === "price_desc") {
      list.sort((a, b) => b.finalPrice - a.finalPrice);
    } else if (sortBy === "discount_desc") {
      list.sort((a, b) => b.discount - a.discount);
    } else if (sortBy === "rating_desc") {
      list.sort((a, b) => b.rating - a.rating);
    }

    return list;
  }, [
    items,
    activeTab,
    activeBoard,
    categoryFilter,
    statusFilter,
    priceCap,
    lowStockOnly,
    inStockOnly,
    onSaleOnly,
    sortBy,
  ]);

  const activeFiltersCount = [
    categoryFilter !== "all",
    statusFilter !== "all",
    priceCap,
    lowStockOnly,
    inStockOnly,
    onSaleOnly,
  ].filter(Boolean).length;

  const resetFilters = () => {
    setCategoryFilter("all");
    setStatusFilter("all");
    setSortBy("recent");
    setPriceCap(false);
    setLowStockOnly(false);
    setInStockOnly(false);
    setOnSaleOnly(false);
  };

  const toggleSelectKey = (key) => {
    setSelectedKeys((prev) =>
      prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key]
    );
  };

  const allFilteredSelected =
    filteredItems.length > 0 &&
    filteredItems.every((it) => selectedKeys.includes(it.key));

  const toggleSelectAll = () => {
    if (allFilteredSelected) {
      setSelectedKeys([]);
    } else {
      setSelectedKeys(filteredItems.map((it) => it.key));
    }
  };

  const handleRemoveItem = async (item) => {
    try {
      setBusy(true);
      const { data } = await axios.delete("/api/user/wishlist", {
        data: { product_id: item.productId, style: String(item.styleIdx) },
      });
      setWishlist(data.wishlist || []);
      setBoards(data.wishlistBoards || []);
      setSelectedKeys((prev) => prev.filter((k) => k !== item.key));
      toast.success(data.message);
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to remove item.");
    } finally {
      setBusy(false);
    }
  };

  const handleBulkRemove = async () => {
    const targets = items.filter((it) => selectedKeys.includes(it.key));
    if (!targets.length) return;
    try {
      setBusy(true);
      const { data } = await axios.delete("/api/user/wishlist", {
        data: {
          items: targets.map((t) => ({
            product_id: t.productId,
            style: String(t.styleIdx),
          })),
        },
      });
      setWishlist(data.wishlist || []);
      setBoards(data.wishlistBoards || []);
      setSelectedKeys([]);
      setSelectMode(false);
      toast.success(data.message);
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to remove items.");
    } finally {
      setBusy(false);
    }
  };

  const handleAddItemToCart = async (item) => {
    if (item.totalQty < 1) {
      toast.error("This product is out of stock.");
      return;
    }
    try {
      const { data } = await axios.get(
        `/api/product/${item.productId}?style=${item.styleIdx}&size=${item.sizeIdx}`
      );
      if (data.quantity < 1) {
        toast.error("This product is out of stock.");
        return;
      }
      const _uid = `${data._id}_${item.styleIdx}_${item.sizeIdx}`;
      const exist = (cart.cartItems || []).find((p) => p._uid === _uid);
      if (exist) {
        const newCart = cart.cartItems.map((p) =>
          p._uid === exist._uid
            ? { ...p, qty: Math.min(p.qty + 1, data.quantity) }
            : p
        );
        dispatch(updateCart(newCart));
      } else {
        dispatch(
          addToCart({
            ...data,
            qty: 1,
            size: data.size,
            _uid,
          })
        );
      }
      toast.success(`"${item.name}" added to cart.`);
    } catch (err) {
      toast.error("Could not add product to cart.");
    }
  };

  const handleBulkAddToCart = async () => {
    const targets = items.filter(
      (it) => selectedKeys.includes(it.key) && it.totalQty > 0
    );
    if (!targets.length) {
      toast.info("Select at least one in-stock item.");
      return;
    }
    setBusy(true);
    let added = 0;
    for (const t of targets) {
      try {
        await handleAddItemToCart(t);
        added++;
      } catch {}
    }
    setBusy(false);
    if (added > 1) {
      toast.success(`${added} items added to your cart.`);
    }
  };

  const handleQuickSaveRecommendation = async (prod) => {
    const alreadySaved = savedProductIds.has(prod._id);
    try {
      if (alreadySaved) {
        const { data } = await axios.delete("/api/user/wishlist", {
          data: { product_id: prod._id },
        });
        setWishlist(data.wishlist || []);
        setBoards(data.wishlistBoards || []);
        toast.info("Removed from your wishlist.");
      } else {
        const { data } = await axios.put("/api/user/wishlist", {
          product_id: prod._id,
          style: "0",
          size: prod.subProducts?.[0]?.sizes?.[0]?.size || "",
        });
        setWishlist(data.wishlist || []);
        setBoards(data.wishlistBoards || []);
        toast.success("Added to your wishlist!");
      }
    } catch (err) {
      toast.error(err.response?.data?.message || "Could not update wishlist.");
    }
  };

  const handleCreateBoard = async (e) => {
    e.preventDefault();
    if (!newBoardName.trim()) return;
    try {
      setBusy(true);
      const { data } = await axios.post("/api/user/wishlist", {
        action: "createBoard",
        name: newBoardName.trim(),
      });
      setBoards(data.wishlistBoards || []);
      setNewBoardName("");
      toast.success(data.message);
    } catch (err) {
      toast.error(err.response?.data?.message || "Could not create board.");
    } finally {
      setBusy(false);
    }
  };

  const handleDeleteBoard = async (e, boardId) => {
    e.stopPropagation();
    try {
      setBusy(true);
      const { data } = await axios.post("/api/user/wishlist", {
        action: "deleteBoard",
        boardId,
      });
      setBoards(data.wishlistBoards || []);
      if (activeBoardId === boardId) setActiveBoardId(null);
      toast.success(data.message);
    } catch (err) {
      toast.error(err.response?.data?.message || "Could not delete board.");
    } finally {
      setBusy(false);
    }
  };

  const handleAddSelectedToBoard = async () => {
    if (!targetBoardId || !selectedKeys.length) return;
    const targets = items.filter((it) => selectedKeys.includes(it.key));
    try {
      setBusy(true);
      const { data } = await axios.post("/api/user/wishlist", {
        action: "addToBoard",
        boardId: targetBoardId,
        items: targets.map((t) => ({
          product_id: t.productId,
          style: String(t.styleIdx),
        })),
      });
      setBoards(data.wishlistBoards || []);
      toast.success(data.message);
    } catch (err) {
      toast.error(err.response?.data?.message || "Could not add to board.");
    } finally {
      setBusy(false);
    }
  };

  const renderItemsGrid = (list) => {
    if (!list.length) {
      return (
        <div className={styles.wishlist__empty}>
          <BsHeart />
          <h3>
            {items.length === 0
              ? "Your wishlist is empty"
              : "No items match your current filters"}
          </h3>
          <p>
            {items.length === 0
              ? "Save your favorite items while browsing so you can track prices, stock, and organize them into boards."
              : "Try clearing or adjusting your active filters to see your saved items."}
          </p>
          {items.length === 0 ? (
            <Link href="/browse">Explore Store</Link>
          ) : (
            <button type="button" onClick={resetFilters}>
              Clear All Filters
            </button>
          )}
        </div>
      );
    }

    return (
      <div className={styles.wishlist__grid}>
        {list.map((item) => {
          const isSelected = selectedKeys.includes(item.key);
          const isOut = item.totalQty <= 0;
          const isLow = item.totalQty > 0 && item.totalQty <= 15;
          const similarHref = item.categoryId
            ? `/browse?category=${item.categoryId}`
            : "/browse";

          return (
            <div
              key={item.key}
              className={`${styles.wishlist__card} ${
                isSelected ? styles.selectedCard : ""
              }`}
            >
              <div className={styles.wishlist__card_media}>
                {selectMode ? (
                  <input
                    type="checkbox"
                    className={styles.wishlist__card_checkbox}
                    checked={isSelected}
                    onChange={() => toggleSelectKey(item.key)}
                  />
                ) : (
                  item.discount > 0 && (
                    <span className={styles.wishlist__card_discount}>
                      -{item.discount}%
                    </span>
                  )
                )}

                <span
                  className={styles.wishlist__card_heartBadge}
                  title="Popularity"
                >
                  {item.sold + 100}
                  <AiFillHeart />
                </span>

                <Link href={`/product/${item.slug}?style=${item.styleIdx}`}>
                  <img src={item.image} alt={item.name} />
                </Link>

                <span className={styles.wishlist__card_sizePill}>
                  {item.sizeLabel}
                </span>

                {isOut ? (
                  <div className={styles.wishlist__card_outOverlay}>
                    <BsBag />
                    <span>Out of Stock</span>
                    <Link href={similarHref}>Similar</Link>
                  </div>
                ) : (
                  <div className={styles.wishlist__card_hoverActions}>
                    <button
                      type="button"
                      onClick={() => handleAddItemToCart(item)}
                      disabled={busy}
                    >
                      <BsBagCheck /> Add to Cart
                    </button>
                    <Link href={similarHref}>Similar</Link>
                  </div>
                )}
              </div>

              <div className={styles.wishlist__card_body}>
                <Link
                  href={`/product/${item.slug}?style=${item.styleIdx}`}
                  className={styles.wishlist__card_title}
                  title={item.name}
                >
                  {item.name}
                </Link>

                <div className={styles.wishlist__card_priceRow}>
                  <div className={styles.wishlist__card_prices}>
                    <span className={styles.wishlist__card_price}>
                      ${item.finalPrice.toFixed(2)}
                    </span>
                    {item.discount > 0 && (
                      <span className={styles.wishlist__card_oldPrice}>
                        ${item.originalPrice.toFixed(2)}
                      </span>
                    )}
                  </div>
                  <button
                    type="button"
                    className={styles.wishlist__card_deleteBtn}
                    onClick={() => handleRemoveItem(item)}
                    disabled={busy}
                    title="Remove from wishlist"
                    aria-label="Remove from wishlist"
                  >
                    <AiOutlineDelete />
                  </button>
                </div>

                <span
                  className={`${styles.wishlist__card_meta} ${
                    isOut ? styles.outStock : isLow ? styles.lowStock : ""
                  }`}
                >
                  {isOut
                    ? "Currently out of stock"
                    : isLow
                    ? `Low stock · Only ${item.totalQty} left`
                    : item.savings > 0
                    ? `Save $${item.savings.toFixed(2)}${
                        item.shipping === 0 ? " · Free Shipping" : ""
                      }`
                    : item.shipping === 0
                    ? "In stock · Free Shipping"
                    : `In stock · +$${item.shipping} shipping`}
                </span>
              </div>
            </div>
          );
        })}
      </div>
    );
  };

  return (
    <Layout session={user?.user} tab={tab}>
      <Head>
        <title>My Wishlist | ShopPay</title>
      </Head>

      <div className={styles.wishlist}>
        <div className={styles.wishlist__breadcrumb}>
          <Link href="/">Home</Link>
          <span>/</span>
          <span>Wishlist</span>
        </div>

        <div className={styles.wishlist__header}>
          <h1>MY WISHLIST</h1>
        </div>

        {/* Tabs */}
        <div className={styles.wishlist__tabs}>
          <button
            type="button"
            className={activeTab === "items" ? styles.activeTab : ""}
            onClick={() => {
              setActiveTab("items");
              setActiveBoardId(null);
            }}
          >
            ITEMS ({items.length})
          </button>
          <button
            type="button"
            className={activeTab === "boards" ? styles.activeTab : ""}
            onClick={() => setActiveTab("boards")}
          >
            BOARDS ({boards.length})
          </button>
        </div>

        {/* ITEMS TAB */}
        {activeTab === "items" && (
          <>
            {/* Filter & Sort Toolbar */}
            <div className={styles.wishlist__toolbar}>
              <div className={styles.wishlist__toolbar_left}>
                <select
                  value={categoryFilter}
                  onChange={(e) => setCategoryFilter(e.target.value)}
                  aria-label="Filter by category"
                >
                  <option value="all">Category: All</option>
                  {categoriesInWishlist.map((cat) => (
                    <option key={cat.id} value={cat.id}>
                      {cat.name} ({cat.count})
                    </option>
                  ))}
                </select>

                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  aria-label="Filter by stock status"
                >
                  <option value="all">Status: All</option>
                  <option value="in_stock">In Stock</option>
                  <option value="low_stock">Low Stock</option>
                  <option value="out_of_stock">Out of Stock</option>
                  <option value="on_sale">On Sale</option>
                </select>

                <button
                  type="button"
                  className={styles.wishlist__toolbar_reset}
                  onClick={resetFilters}
                >
                  All Filters
                  {activeFiltersCount > 0 ? ` (${activeFiltersCount})` : ""}
                </button>
              </div>

              <div className={styles.wishlist__toolbar_right}>
                <span className={styles.wishlist__toolbar_label}>Sort by</span>
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  aria-label="Sort wishlist"
                >
                  <option value="recent">Recently Added</option>
                  <option value="price_asc">Price: Low to High</option>
                  <option value="price_desc">Price: High to Low</option>
                  <option value="discount_desc">Biggest Discount</option>
                  <option value="rating_desc">Highest Rated</option>
                </select>
              </div>
            </div>

            {/* Quick filter chips + Select toggle */}
            <div className={styles.wishlist__chipsRow}>
              <div className={styles.wishlist__chips}>
                <button
                  type="button"
                  className={`${styles.wishlist__chip} ${
                    priceCap ? styles.activeChip : ""
                  }`}
                  onClick={() => setPriceCap((p) => !p)}
                >
                  Under $50
                </button>
                <button
                  type="button"
                  className={`${styles.wishlist__chip} ${
                    lowStockOnly ? styles.activeChip : ""
                  }`}
                  onClick={() => setLowStockOnly((p) => !p)}
                >
                  Low Stock
                </button>
                <button
                  type="button"
                  className={`${styles.wishlist__chip} ${
                    inStockOnly ? styles.activeChip : ""
                  }`}
                  onClick={() => setInStockOnly((p) => !p)}
                >
                  In Stock
                </button>
                <button
                  type="button"
                  className={`${styles.wishlist__chip} ${
                    onSaleOnly ? styles.activeChip : ""
                  }`}
                  onClick={() => setOnSaleOnly((p) => !p)}
                >
                  On Sale
                </button>
              </div>

              {items.length > 0 && (
                <button
                  type="button"
                  className={styles.wishlist__selectToggle}
                  onClick={() => {
                    setSelectMode((p) => !p);
                    setSelectedKeys([]);
                  }}
                >
                  {selectMode ? "Cancel Selection" : "Select"}
                </button>
              )}
            </div>

            {/* Bulk Selection Action Bar */}
            {selectMode && (
              <div className={styles.wishlist__bulkBar}>
                <div className={styles.wishlist__bulkBar_left}>
                  <label className={styles.wishlist__bulkBar_check}>
                    <input
                      type="checkbox"
                      checked={allFilteredSelected}
                      onChange={toggleSelectAll}
                    />
                    Select All
                  </label>
                  <span className={styles.wishlist__bulkBar_count}>
                    ({selectedKeys.length} selected)
                  </span>
                </div>

                <div className={styles.wishlist__bulkBar_actions}>
                  {boards.length > 0 && (
                    <>
                      <select
                        value={targetBoardId}
                        onChange={(e) => setTargetBoardId(e.target.value)}
                      >
                        <option value="">Choose board...</option>
                        {boards.map((b) => (
                          <option key={b._id} value={b._id}>
                            {b.name}
                          </option>
                        ))}
                      </select>
                      <button
                        type="button"
                        className={styles.wishlist__bulkBar_btn}
                        disabled={!targetBoardId || !selectedKeys.length || busy}
                        onClick={handleAddSelectedToBoard}
                      >
                        Save to Board
                      </button>
                    </>
                  )}
                  <button
                    type="button"
                    className={styles.wishlist__bulkBar_btn}
                    disabled={!selectedKeys.length || busy}
                    onClick={handleBulkAddToCart}
                  >
                    <BsBagCheck /> Add to Cart
                  </button>
                  <button
                    type="button"
                    className={`${styles.wishlist__bulkBar_btn} ${styles.danger}`}
                    disabled={!selectedKeys.length || busy}
                    onClick={handleBulkRemove}
                  >
                    <AiOutlineDelete /> Delete
                  </button>
                </div>
              </div>
            )}

            {/* ShopPay Club Promo Strip */}
            {showClubBanner && (
              <div className={styles.wishlist__clubBanner}>
                <div className={styles.wishlist__clubBanner_info}>
                  <span className={styles.wishlist__clubBanner_badge}>
                    <BsStars /> SHOPPAY CLUB
                  </span>
                  <span>
                    Use code <b>“VIP30”</b> at checkout to enjoy 30% off
                    eligible items from your wishlist!
                  </span>
                </div>
                <div className={styles.wishlist__clubBanner_actions}>
                  <Link
                    href="/browse"
                    className={styles.wishlist__clubBanner_cta}
                  >
                    Shop Now
                  </Link>
                  <button
                    type="button"
                    className={styles.wishlist__clubBanner_close}
                    onClick={() => setShowClubBanner(false)}
                    aria-label="Close banner"
                  >
                    <AiOutlineClose />
                  </button>
                </div>
              </div>
            )}

            {/* Main Wishlist Grid */}
            {renderItemsGrid(filteredItems)}
          </>
        )}

        {/* BOARDS TAB */}
        {activeTab === "boards" && (
          <div className={styles.wishlist__boards}>
            <form
              className={styles.wishlist__boards_create}
              onSubmit={handleCreateBoard}
            >
              <input
                type="text"
                placeholder="New board name (e.g. Tech Setup, Summer Looks)..."
                value={newBoardName}
                onChange={(e) => setNewBoardName(e.target.value)}
                maxLength={40}
              />
              <button type="submit" disabled={busy || !newBoardName.trim()}>
                <AiOutlinePlus /> Create Board
              </button>
            </form>

            {activeBoard ? (
              <>
                <div className={styles.wishlist__boards_activeHeader}>
                  <h3>
                    {activeBoard.name} ({filteredItems.length} items)
                  </h3>
                  <button
                    type="button"
                    onClick={() => setActiveBoardId(null)}
                  >
                    ← Back to all boards
                  </button>
                </div>
                {renderItemsGrid(filteredItems)}
              </>
            ) : boards.length === 0 ? (
              <div className={styles.wishlist__empty}>
                <BsStars />
                <h3>No boards yet</h3>
                <p>
                  Create custom boards to organize your saved items by style,
                  event, or shopping list. Then use “Select” on the Items tab to
                  add products into a board.
                </p>
              </div>
            ) : (
              <div className={styles.wishlist__boards_grid}>
                {boards.map((board) => {
                  const boardKeySet = new Set(
                    (board.items || []).map(
                      (bi) => `${bi.product}_${Number(bi.style) || 0}`
                    )
                  );
                  const boardItems = items.filter((it) =>
                    boardKeySet.has(it.key)
                  );
                  return (
                    <div
                      key={board._id}
                      className={styles.wishlist__boards_card}
                      onClick={() => setActiveBoardId(board._id)}
                    >
                      <div className={styles.wishlist__boards_mosaic}>
                        {boardItems.length > 0 ? (
                          boardItems
                            .slice(0, 4)
                            .map((bi) => (
                              <img
                                key={bi.key}
                                src={bi.image}
                                alt={bi.name}
                              />
                            ))
                        ) : (
                          <div
                            className={styles.wishlist__boards_mosaic_empty}
                          >
                            Empty board
                          </div>
                        )}
                      </div>
                      <div className={styles.wishlist__boards_footer}>
                        <div>
                          <h4>{board.name}</h4>
                          <span>{boardItems.length} items</span>
                        </div>
                        <button
                          type="button"
                          onClick={(e) => handleDeleteBoard(e, board._id)}
                          title="Delete board"
                          aria-label="Delete board"
                        >
                          <AiOutlineDelete />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* YOU MIGHT ALSO LIKE */}
        {recommendations && recommendations.length > 0 && (
          <section className={styles.wishlist__recommendations}>
            <h2>You Might Also Like</h2>
            <div className={styles.wishlist__grid}>
              {recommendations.map((prod) => {
                const sp = prod.subProducts?.[0];
                const img = sp?.images?.[0]?.url || "/images/no_image.png";
                const orig = Number(sp?.sizes?.[0]?.price || 0);
                const disc = Number(sp?.discount || 0);
                const finalP =
                  disc > 0 ? Number((orig * (1 - disc / 100)).toFixed(2)) : orig;
                const isSaved = savedProductIds.has(prod._id);

                return (
                  <div
                    key={prod._id}
                    className={styles.wishlist__recommendations_cardWrap}
                  >
                    <div className={styles.wishlist__card_media}>
                      {disc > 0 && (
                        <span className={styles.wishlist__card_discount}>
                          -{disc}%
                        </span>
                      )}
                      <button
                        type="button"
                        className={`${
                          styles.wishlist__recommendations_saveBtn
                        } ${isSaved ? styles.saved : ""}`}
                        onClick={() => handleQuickSaveRecommendation(prod)}
                        title={
                          isSaved ? "Remove from wishlist" : "Save to wishlist"
                        }
                        aria-label={
                          isSaved ? "Remove from wishlist" : "Save to wishlist"
                        }
                      >
                        {isSaved ? <AiFillHeart /> : <AiOutlineHeart />}
                      </button>
                      <Link href={`/product/${prod.slug}?style=0`}>
                        <img src={img} alt={prod.name} />
                      </Link>
                    </div>
                    <div className={styles.wishlist__card_body}>
                      <Link
                        href={`/product/${prod.slug}?style=0`}
                        className={styles.wishlist__card_title}
                        title={prod.name}
                      >
                        {prod.name}
                      </Link>
                      <div className={styles.wishlist__card_prices}>
                        <span className={styles.wishlist__card_price}>
                          ${finalP.toFixed(2)}
                        </span>
                        {disc > 0 && (
                          <span className={styles.wishlist__card_oldPrice}>
                            ${orig.toFixed(2)}
                          </span>
                        )}
                      </div>
                      <span className={styles.wishlist__card_meta}>
                        {prod.brand ? `${prod.brand} · ` : ""}
                        {prod.shipping === 0
                          ? "Free Shipping"
                          : `+$${prod.shipping} shipping`}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        )}
      </div>
    </Layout>
  );
}

export async function getServerSideProps(ctx) {
  const { query, req } = ctx;
  const session = await getSession({ req });

  if (!session) {
    return {
      redirect: {
        destination: "/signin?callbackUrl=/profile/wishlist",
        permanent: false,
      },
    };
  }

  const tab = query.tab || 2;
  await db.connectDb();

  const dbUser = await User.findById(session.user.id)
    .populate({
      path: "wishlist.product",
      model: Product,
      populate: { path: "category", model: Category },
    })
    .lean();

  const initialWishlist = (dbUser?.wishlist || []).filter(
    (item) => item.product
  );
  const initialBoards = dbUser?.wishlistBoards || [];

  const savedIds = initialWishlist.map((w) => w.product._id);
  const savedCatIds = [
    ...new Set(
      initialWishlist
        .map((w) => w.product?.category?._id?.toString())
        .filter(Boolean)
    ),
  ];

  // Prioritize similar categories, then fill up to 8 popular recommendations
  let recommendations = [];
  if (savedCatIds.length) {
    recommendations = await Product.find({
      _id: { $nin: savedIds },
      category: { $in: savedCatIds },
    })
      .sort({ rating: -1, createdAt: -1 })
      .limit(8)
      .lean();
  }
  if (recommendations.length < 8) {
    const excludeIds = [...savedIds, ...recommendations.map((r) => r._id)];
    const extra = await Product.find({ _id: { $nin: excludeIds } })
      .sort({ rating: -1, createdAt: -1 })
      .limit(8 - recommendations.length)
      .lean();
    recommendations = [...recommendations, ...extra];
  }

  return {
    props: {
      user: session,
      tab,
      initialWishlist: JSON.parse(JSON.stringify(initialWishlist)),
      initialBoards: JSON.parse(JSON.stringify(initialBoards)),
      recommendations: JSON.parse(JSON.stringify(recommendations)),
    },
  };
}
