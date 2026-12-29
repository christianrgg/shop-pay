import { useEffect, useMemo, useRef, useState } from "react";
import { getSession, signIn } from "next-auth/react";
import Head from "next/head";
import Link from "next/link";
import { useRouter } from "next/router";
import axios from "axios";
import { toast } from "react-toastify";
import {
  AiFillStar,
  AiOutlineDown,
  AiOutlineLike,
  AiOutlinePlus,
  AiOutlineRight,
  AiOutlineSearch,
  AiOutlineUp,
} from "react-icons/ai";
import {
  BiChevronLeft,
  BiChevronRight,
  BiCreditCard,
  BiGift,
  BiMap,
  BiPackage,
  BiReceipt,
  BiRefresh,
  BiSupport,
} from "react-icons/bi";
import { BsBoxSeam, BsCheck2Square, BsXSquare } from "react-icons/bs";
import { RiCustomerService2Line, RiRefund2Line } from "react-icons/ri";
import Footer from "../components/footer";
import Order from "../models/Order";
import SupportTicket from "../models/SupportTicket";
import db from "../utils/db";
import {
  faqCategories,
  getAutoReply,
  quickActions,
} from "../data/customerService";
import styles from "../styles/customerService.module.scss";

const defaultCountry = {
  name: "Mexico",
  flag: "https://res.cloudinary.com/ddfzagwob/image/upload/v1677296699/shoppay/mexico_d5fjyu.png",
};

function renderActionIcon(key) {
  switch (key) {
    case "order":
      return <BiPackage />;
    case "address":
      return <BiMap />;
    case "cancel":
      return <BsXSquare />;
    case "coupon":
      return <BiGift />;
    case "delivery":
      return <BsCheck2Square />;
    case "payment":
      return <BiCreditCard />;
    case "invoice":
      return <BiReceipt />;
    case "return":
      return <RiRefund2Line />;
    default:
      return <BsBoxSeam />;
  }
}

export default function CustomerServicePage({
  session,
  initialTab,
  initialOrders,
  initialTickets,
}) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState(initialTab || "chat");

  // Chat state
  const [messages, setMessages] = useState([]);
  const [inputText, setInputText] = useState("");
  const [activeFaqCat, setActiveFaqCat] = useState("hot");
  const [faqOffset, setFaqOffset] = useState(0);
  const [showPills, setShowPills] = useState(true);
  const [timeLabel, setTimeLabel] = useState("");
  const chatEndRef = useRef(null);
  const tilesRef = useRef(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(true);

  // Service records state
  const [tickets, setTickets] = useState(initialTickets || []);
  const [expandedTicketId, setExpandedTicketId] = useState(null);
  const [replyTextMap, setReplyTextMap] = useState({});
  const [showNewTicketForm, setShowNewTicketForm] = useState(false);
  const [ticketTopic, setTicketTopic] = useState("Shipping & Delivery");
  const [ticketOrderId, setTicketOrderId] = useState("");
  const [ticketMessage, setTicketMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);

  // FAQ tab state
  const [faqSearch, setFaqSearch] = useState("");
  const [faqTabCat, setFaqTabCat] = useState("all");
  const [openFaqKey, setOpenFaqKey] = useState("hot-0");

  // Rating modal state
  const [showRatingModal, setShowRatingModal] = useState(false);
  const [ratingValue, setRatingValue] = useState(5);
  const [ratingFeedback, setRatingFeedback] = useState("");

  useEffect(() => {
    const now = new Date();
    setTimeLabel(
      now.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
    );
  }, []);

  useEffect(() => {
    if (router.query.tab && ["chat", "records", "faq"].includes(router.query.tab)) {
      setActiveTab(router.query.tab);
    }
  }, [router.query.tab]);

  useEffect(() => {
    if (messages.length > 0) {
      chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages]);

  const switchTab = (nextTab) => {
    setActiveTab(nextTab);
    router.replace(`/customer-service?tab=${nextTab}`, undefined, {
      shallow: true,
    });
  };

  const currentFaqCategory = useMemo(
    () =>
      faqCategories.find((c) => c.id === activeFaqCat) || faqCategories[0],
    [activeFaqCat]
  );

  const visibleChatQuestions = useMemo(() => {
    const qs = currentFaqCategory.questions || [];
    if (qs.length <= 4) return qs;
    const out = [];
    for (let i = 0; i < 4; i++) {
      out.push(qs[(faqOffset + i) % qs.length]);
    }
    return out;
  }, [currentFaqCategory, faqOffset]);

  const handleCycleQuestions = () => {
    const len = currentFaqCategory.questions.length;
    if (len > 4) {
      setFaqOffset((prev) => (prev + 2) % len);
    } else {
      const idx = faqCategories.findIndex((c) => c.id === activeFaqCat);
      const next = faqCategories[(idx + 1) % faqCategories.length];
      setActiveFaqCat(next.id);
      setFaqOffset(0);
    }
  };

  const updateTilesScroll = () => {
    const el = tilesRef.current;
    if (!el) return;
    setCanScrollLeft(el.scrollLeft > 4);
    setCanScrollRight(el.scrollLeft + el.clientWidth < el.scrollWidth - 4);
  };

  useEffect(() => {
    updateTilesScroll();
    window.addEventListener("resize", updateTilesScroll);
    return () => window.removeEventListener("resize", updateTilesScroll);
  }, [activeTab]);

  const scrollTiles = (dir) => {
    if (tilesRef.current) {
      tilesRef.current.scrollBy({ left: dir * 260, behavior: "smooth" });
    }
  };

  const handleQuickAction = (action) => {
    if (action.id === "select_order") {
      setMessages((prev) => [
        ...prev,
        { id: Date.now() + "_u", sender: "user", text: action.prompt },
        {
          id: Date.now() + "_b",
          sender: "bot",
          text: session
            ? initialOrders.length > 0
              ? "Select one of your recent orders below so I can help you right away:"
              : "You don't have any orders yet. Once you place an order, it will appear here for quick assistance."
            : "Please sign in so I can load your ShopPay orders and assist you with a specific shipment.",
          showOrders: Boolean(session && initialOrders.length > 0),
          cta: !session
            ? { label: "Sign in", action: "signin" }
            : initialOrders.length === 0
            ? { label: "Explore Store", href: "/browse" }
            : null,
        },
      ]);
      return;
    }

    setMessages((prev) => [
      ...prev,
      { id: Date.now() + "_u", sender: "user", text: action.prompt },
      {
        id: Date.now() + "_b",
        sender: "bot",
        text: action.reply,
        cta: action.cta,
      },
    ]);
  };

  const handleSelectOrderInChat = (order) => {
    setTicketOrderId(order._id);
    setMessages((prev) => [
      ...prev,
      {
        id: Date.now() + "_u",
        sender: "user",
        text: `Order #${order._id.slice(-8).toUpperCase()} — $${order.total} (${order.status})`,
      },
      {
        id: Date.now() + "_b",
        sender: "bot",
        text: `Got it! Order #${order._id.slice(-8).toUpperCase()} is currently “${order.status}” (${
          order.isPaid ? "Paid" : "Unpaid"
        }, Total: $${order.total}). You can view the full order details or open a dedicated support ticket for this order.`,
        cta: { label: "Open Order Details", href: `/order/${order._id}` },
        suggestTicket: true,
        orderId: order._id,
      },
    ]);
  };

  const handleQuestionClick = (qObj) => {
    setMessages((prev) => [
      ...prev,
      { id: Date.now() + "_u", sender: "user", text: qObj.q },
      {
        id: Date.now() + "_b",
        sender: "bot",
        text: qObj.a,
        suggestTicket: true,
      },
    ]);
  };

  const handleSendMessage = (e) => {
    e.preventDefault();
    const trimmed = inputText.trim();
    if (!trimmed) return;
    const reply = getAutoReply(trimmed);
    setMessages((prev) => [
      ...prev,
      { id: Date.now() + "_u", sender: "user", text: trimmed },
      {
        id: Date.now() + "_b",
        sender: "bot",
        text: reply.text,
        cta: reply.cta,
        suggestTicket: reply.suggestTicket,
        originalQuery: trimmed,
      },
    ]);
    setInputText("");
  };

  const openTicketFromChat = (prefillText = "", orderId = "") => {
    if (!session) {
      signIn(undefined, { callbackUrl: "/customer-service?tab=records" });
      return;
    }
    if (prefillText) setTicketMessage(prefillText);
    if (orderId) setTicketOrderId(orderId);
    setShowNewTicketForm(true);
    switchTab("records");
  };

  const handleCreateTicket = async (e) => {
    e.preventDefault();
    if (!ticketMessage.trim()) {
      toast.error("Please describe your issue.");
      return;
    }
    try {
      setSubmitting(true);
      const { data } = await axios.post("/api/user/support", {
        topic: ticketTopic,
        orderId: ticketOrderId,
        message: ticketMessage.trim(),
      });
      setTickets(data.tickets || []);
      setTicketMessage("");
      setTicketOrderId("");
      setShowNewTicketForm(false);
      if (data.ticket?._id) setExpandedTicketId(data.ticket._id);
      toast.success(data.message);
    } catch (err) {
      toast.error(
        err.response?.data?.message || "Could not create support ticket."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleTicketReply = async (e, ticketId) => {
    e.preventDefault();
    const text = (replyTextMap[ticketId] || "").trim();
    if (!text) return;
    try {
      setSubmitting(true);
      const { data } = await axios.put("/api/user/support", {
        ticketId,
        message: text,
      });
      setTickets(data.tickets || []);
      setReplyTextMap((prev) => ({ ...prev, [ticketId]: "" }));
      toast.success("Reply sent.");
    } catch (err) {
      toast.error(err.response?.data?.message || "Could not send reply.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleSubmitRating = async () => {
    if (!session) {
      toast.success(`Thank you for rating ShopPay ${ratingValue}/5!`);
      setShowRatingModal(false);
      setRatingFeedback("");
      return;
    }
    try {
      setSubmitting(true);
      const { data } = await axios.post("/api/user/support", {
        action: "rate",
        rating: ratingValue,
        feedback: ratingFeedback,
      });
      setTickets(data.tickets || []);
      setShowRatingModal(false);
      setRatingFeedback("");
      toast.success(data.message);
    } catch (err) {
      toast.error(err.response?.data?.message || "Could not save rating.");
    } finally {
      setSubmitting(false);
    }
  };

  const filteredFaqs = useMemo(() => {
    const q = faqSearch.trim().toLowerCase();
    const cats =
      faqTabCat === "all"
        ? faqCategories
        : faqCategories.filter((c) => c.id === faqTabCat);
    const out = [];
    for (const c of cats) {
      c.questions.forEach((item, idx) => {
        if (
          !q ||
          item.q.toLowerCase().includes(q) ||
          item.a.toLowerCase().includes(q)
        ) {
          out.push({
            key: `${c.id}-${idx}`,
            category: c.label,
            ...item,
          });
        }
      });
    }
    return out;
  }, [faqSearch, faqTabCat]);

  return (
    <div className={styles.cs}>
      <Head>
        <title>Customer Service | ShopPay</title>
      </Head>

      {/* Top Help & Contact Header */}
      <header className={styles.cs__topbar}>
        <div className={styles.cs__topbar_inner}>
          <div className={styles.cs__topbar_brand}>
            <Link href="/">
              <img src="/logo.png" alt="ShopPay" />
            </Link>
            <span>HELP & CONTACT</span>
          </div>

          <nav className={styles.cs__topbar_nav}>
            <button
              type="button"
              className={activeTab === "chat" ? styles.activeNav : ""}
              onClick={() => switchTab("chat")}
            >
              Customer Service
            </button>
            <button
              type="button"
              className={activeTab === "records" ? styles.activeNav : ""}
              onClick={() => switchTab("records")}
            >
              Service Records{tickets.length > 0 ? ` (${tickets.length})` : ""}
            </button>
            <button
              type="button"
              className={activeTab === "faq" ? styles.activeNav : ""}
              onClick={() => switchTab("faq")}
            >
              FAQ
            </button>
          </nav>
        </div>
      </header>

      <main className={styles.cs__main}>
        {/* ==================== TAB 1: CUSTOMER SERVICE CHAT ==================== */}
        {activeTab === "chat" && (
          <div className={styles.cs__window}>
            <div className={styles.cs__winHeader}>
              <div className={styles.cs__winHeader_left}>
                <div className={styles.cs__winHeader_avatar}>S</div>
                <div className={styles.cs__winHeader_title}>
                  <h2>ShopPay</h2>
                  <span>Customer Service</span>
                </div>
              </div>

              <button
                type="button"
                className={styles.cs__winHeader_rateBtn}
                onClick={() => setShowRatingModal(true)}
              >
                <AiOutlineLike />
                Rate Service
              </button>
            </div>

            <div className={styles.cs__body}>
              {timeLabel && <div className={styles.cs__time}>{timeLabel}</div>}

              {/* Welcome greeting */}
              <div className={styles.cs__botRow}>
                <div className={styles.cs__botIcon}>
                  <RiCustomerService2Line />
                </div>
                <div className={styles.cs__botBubble}>
                  Welcome to ShopPay
                  {session?.user?.name ? `, ${session.user.name}` : ""}! How can
                  I help you today?
                </div>
              </div>

              {/* Horizontal Quick Action Tiles */}
              <div className={styles.cs__tilesWrap}>
                {canScrollLeft && (
                  <button
                    type="button"
                    className={`${styles.cs__scrollBtn} ${styles.cs__scrollBtn_left}`}
                    onClick={() => scrollTiles(-1)}
                    aria-label="Previous actions"
                  >
                    <BiChevronLeft />
                  </button>
                )}
                <div
                  className={styles.cs__tiles}
                  ref={tilesRef}
                  onScroll={updateTilesScroll}
                >
                  {quickActions.map((act) => (
                    <button
                      type="button"
                      key={act.id}
                      className={styles.cs__tile}
                      onClick={() => handleQuickAction(act)}
                    >
                      {renderActionIcon(act.icon)}
                      <span>{act.label}</span>
                    </button>
                  ))}
                </div>
                {canScrollRight && (
                  <button
                    type="button"
                    className={`${styles.cs__scrollBtn} ${styles.cs__scrollBtn_right}`}
                    onClick={() => scrollTiles(1)}
                    aria-label="More actions"
                  >
                    <BiChevronRight />
                  </button>
                )}
              </div>

              {/* Embedded Interactive FAQ Card */}
              <div className={styles.cs__faqBox}>
                <div className={styles.cs__faqBox_tabs}>
                  {faqCategories.map((cat) => (
                    <button
                      type="button"
                      key={cat.id}
                      className={
                        activeFaqCat === cat.id ? styles.activeFaqTab : ""
                      }
                      onClick={() => {
                        setActiveFaqCat(cat.id);
                        setFaqOffset(0);
                      }}
                    >
                      {cat.label}
                    </button>
                  ))}
                </div>

                <ul className={styles.cs__faqBox_list}>
                  {visibleChatQuestions.map((qObj, idx) => (
                    <li key={qObj.q}>
                      <button
                        type="button"
                        onClick={() => handleQuestionClick(qObj)}
                      >
                        <div className={styles.cs__faqBox_qLeft}>
                          <b className={styles[`rank${idx + 1}`]}>{idx + 1}</b>
                          <span>{qObj.q}</span>
                        </div>
                        <AiOutlineRight className={styles.cs__faqBox_arrow} />
                      </button>
                    </li>
                  ))}
                </ul>

                <div className={styles.cs__faqBox_footer}>
                  <button type="button" onClick={handleCycleQuestions}>
                    <BiRefresh /> Change
                  </button>
                </div>
              </div>

              {/* Live Conversation Thread */}
              {messages.map((msg) =>
                msg.sender === "user" ? (
                  <div key={msg.id} className={styles.cs__userRow}>
                    <div className={styles.cs__userBubble}>{msg.text}</div>
                  </div>
                ) : (
                  <div key={msg.id} className={styles.cs__botRow}>
                    <div className={styles.cs__botIcon}>
                      <RiCustomerService2Line />
                    </div>
                    <div className={styles.cs__botBubble}>
                      <p>{msg.text}</p>

                      {msg.showOrders && (
                        <div className={styles.cs__orderPicker}>
                          {initialOrders.slice(0, 5).map((ord) => (
                            <button
                              type="button"
                              key={ord._id}
                              className={styles.cs__orderPicker_item}
                              onClick={() => handleSelectOrderInChat(ord)}
                            >
                              <div>
                                <strong>
                                  Order #{ord._id.slice(-8).toUpperCase()}
                                </strong>
                                <small>
                                  {ord.products?.length || 0} item(s) · $
                                  {ord.total} · {ord.status}
                                </small>
                              </div>
                              <AiOutlineRight />
                            </button>
                          ))}
                        </div>
                      )}

                      {(msg.cta || msg.suggestTicket) && (
                        <div className={styles.cs__botActions}>
                          {msg.cta?.href && (
                            <Link href={msg.cta.href}>{msg.cta.label}</Link>
                          )}
                          {msg.cta?.action === "signin" && (
                            <button
                              type="button"
                              onClick={() =>
                                signIn(undefined, {
                                  callbackUrl: "/customer-service",
                                })
                              }
                            >
                              {msg.cta.label}
                            </button>
                          )}
                          {msg.cta?.action === "open_ticket" && (
                            <button
                              type="button"
                              onClick={() => openTicketFromChat()}
                            >
                              {msg.cta.label}
                            </button>
                          )}
                          {msg.suggestTicket && (
                            <button
                              type="button"
                              onClick={() =>
                                openTicketFromChat(
                                  msg.originalQuery || "",
                                  msg.orderId || ""
                                )
                              }
                            >
                              Create Support Ticket
                            </button>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                )
              )}
              <div ref={chatEndRef} />
            </div>

            {/* Bottom Quick Pills Strip */}
            <div className={styles.cs__pillsBar}>
              {showPills ? (
                <div className={styles.cs__pillsBar_list}>
                  {quickActions.slice(0, 6).map((act) => (
                    <button
                      type="button"
                      key={act.id}
                      onClick={() => handleQuickAction(act)}
                    >
                      {act.label}
                    </button>
                  ))}
                </div>
              ) : (
                <span style={{ fontSize: "12px", color: "#888" }}>
                  Quick actions hidden
                </span>
              )}
              <button
                type="button"
                className={styles.cs__pillsBar_toggle}
                onClick={() => setShowPills((p) => !p)}
                aria-label="Toggle quick actions"
              >
                {showPills ? <AiOutlineDown /> : <AiOutlineUp />}
              </button>
            </div>

            {/* Message Composer */}
            <form className={styles.cs__composer} onSubmit={handleSendMessage}>
              <input
                type="text"
                placeholder="Type your message here..."
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
              />
              <button type="submit" disabled={!inputText.trim()}>
                Send
              </button>
            </form>
          </div>
        )}

        {/* ==================== TAB 2: SERVICE RECORDS ==================== */}
        {activeTab === "records" && (
          <div className={styles.cs__panel}>
            <div className={styles.cs__panelHeader}>
              <h2>Service Records</h2>
              {session && (
                <button
                  type="button"
                  onClick={() => setShowNewTicketForm((p) => !p)}
                >
                  <AiOutlinePlus />
                  {showNewTicketForm ? "Close Form" : "New Support Ticket"}
                </button>
              )}
            </div>

            {!session ? (
              <div className={styles.cs__empty}>
                <BiSupport />
                <h3>Sign in to view your Service Records</h3>
                <p>
                  Track your support tickets, order inquiries, and return
                  requests in one place.
                </p>
                <button
                  type="button"
                  onClick={() =>
                    signIn(undefined, {
                      callbackUrl: "/customer-service?tab=records",
                    })
                  }
                >
                  Sign in
                </button>
              </div>
            ) : (
              <>
                {showNewTicketForm && (
                  <form
                    className={styles.cs__newTicketForm}
                    onSubmit={handleCreateTicket}
                  >
                    <div className={styles.cs__newTicketForm_row}>
                      <select
                        value={ticketTopic}
                        onChange={(e) => setTicketTopic(e.target.value)}
                      >
                        <option value="Shipping & Delivery">
                          Shipping & Delivery
                        </option>
                        <option value="Returns & Refunds">
                          Returns & Refunds
                        </option>
                        <option value="Cancel Order">Cancel Order</option>
                        <option value="Change Address">Change Address</option>
                        <option value="Payment & Account">
                          Payment & Account
                        </option>
                        <option value="General Inquiry">General Inquiry</option>
                      </select>

                      <select
                        value={ticketOrderId}
                        onChange={(e) => setTicketOrderId(e.target.value)}
                      >
                        <option value="">Related Order (optional)</option>
                        {initialOrders.map((ord) => (
                          <option key={ord._id} value={ord._id}>
                            Order #{ord._id.slice(-8).toUpperCase()} — $
                            {ord.total} ({ord.status})
                          </option>
                        ))}
                      </select>
                    </div>

                    <textarea
                      placeholder="Describe how we can help you..."
                      value={ticketMessage}
                      onChange={(e) => setTicketMessage(e.target.value)}
                    />

                    <div className={styles.cs__newTicketForm_actions}>
                      <button
                        type="button"
                        onClick={() => setShowNewTicketForm(false)}
                      >
                        Cancel
                      </button>
                      <button type="submit" disabled={submitting}>
                        {submitting ? "Submitting..." : "Submit Ticket"}
                      </button>
                    </div>
                  </form>
                )}

                {tickets.length === 0 ? (
                  <div className={styles.cs__empty}>
                    <BiSupport />
                    <h3>No service records yet</h3>
                    <p>
                      Whenever you submit a support ticket or rate our service,
                      it will be recorded here with full conversation history.
                    </p>
                    <button
                      type="button"
                      onClick={() => setShowNewTicketForm(true)}
                    >
                      Create First Ticket
                    </button>
                  </div>
                ) : (
                  <div className={styles.cs__ticketList}>
                    {tickets.map((t) => {
                      const isOpen = expandedTicketId === t._id;
                      const statusClass =
                        t.status === "Resolved"
                          ? styles.resolved
                          : t.status === "In Progress"
                          ? styles.progress
                          : styles.open;
                      return (
                        <div key={t._id} className={styles.cs__ticket}>
                          <div
                            className={styles.cs__ticket_head}
                            onClick={() =>
                              setExpandedTicketId(isOpen ? null : t._id)
                            }
                          >
                            <div className={styles.cs__ticket_meta}>
                              <strong>
                                {t.ticketNumber} · {t.topic}
                              </strong>
                              <span>
                                {t.orderId
                                  ? `Order #${t.orderId
                                      .slice(-8)
                                      .toUpperCase()} · `
                                  : ""}
                                {new Date(t.createdAt).toLocaleDateString()} ·{" "}
                                {t.messages?.length || 0} message(s)
                              </span>
                            </div>
                            <span
                              className={`${styles.cs__ticket_status} ${statusClass}`}
                            >
                              {t.status}
                            </span>
                          </div>

                          {isOpen && (
                            <div className={styles.cs__ticket_body}>
                              {(t.messages || []).map((m, idx) => (
                                <div
                                  key={m._id || idx}
                                  className={`${styles.cs__ticket_msg} ${
                                    m.sender === "user"
                                      ? styles.userMsg
                                      : styles.supportMsg
                                  }`}
                                >
                                  {m.text}
                                </div>
                              ))}

                              <form
                                className={styles.cs__ticket_reply}
                                onSubmit={(e) => handleTicketReply(e, t._id)}
                              >
                                <input
                                  type="text"
                                  placeholder="Add a follow-up message..."
                                  value={replyTextMap[t._id] || ""}
                                  onChange={(e) =>
                                    setReplyTextMap((prev) => ({
                                      ...prev,
                                      [t._id]: e.target.value,
                                    }))
                                  }
                                />
                                <button type="submit" disabled={submitting}>
                                  Reply
                                </button>
                              </form>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </>
            )}
          </div>
        )}

        {/* ==================== TAB 3: FULL FAQ ==================== */}
        {activeTab === "faq" && (
          <div className={styles.cs__panel}>
            <div className={styles.cs__panelHeader}>
              <h2>Frequently Asked Questions</h2>
              <button type="button" onClick={() => switchTab("chat")}>
                <RiCustomerService2Line /> Chat with Support
              </button>
            </div>

            <div className={styles.cs__faqSearch}>
              <AiOutlineSearch />
              <input
                type="text"
                placeholder="Search questions (shipping, refund, coupons, tracking...)"
                value={faqSearch}
                onChange={(e) => setFaqSearch(e.target.value)}
              />
            </div>

            <div className={styles.cs__faqPills}>
              <button
                type="button"
                className={faqTabCat === "all" ? styles.activeFaqPill : ""}
                onClick={() => setFaqTabCat("all")}
              >
                All Topics
              </button>
              {faqCategories.map((c) => (
                <button
                  type="button"
                  key={c.id}
                  className={faqTabCat === c.id ? styles.activeFaqPill : ""}
                  onClick={() => setFaqTabCat(c.id)}
                >
                  {c.label}
                </button>
              ))}
            </div>

            {filteredFaqs.length === 0 ? (
              <div className={styles.cs__empty}>
                <AiOutlineSearch />
                <h3>No matching questions found</h3>
                <p>
                  Try another keyword or ask directly in Customer Service chat.
                </p>
                <button type="button" onClick={() => switchTab("chat")}>
                  Ask Customer Service
                </button>
              </div>
            ) : (
              <div className={styles.cs__accordion}>
                {filteredFaqs.map((item) => {
                  const isOpen = openFaqKey === item.key;
                  return (
                    <div key={item.key} className={styles.cs__accordion_item}>
                      <button
                        type="button"
                        className={styles.cs__accordion_trigger}
                        onClick={() =>
                          setOpenFaqKey(isOpen ? null : item.key)
                        }
                      >
                        <span>{item.q}</span>
                        {isOpen ? <AiOutlineUp /> : <AiOutlineDown />}
                      </button>
                      {isOpen && (
                        <div className={styles.cs__accordion_answer}>
                          {item.a}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </main>

      {/* Rating Modal */}
      {showRatingModal && (
        <div
          className={styles.cs__modalBackdrop}
          onClick={() => setShowRatingModal(false)}
        >
          <div
            className={styles.cs__modal}
            onClick={(e) => e.stopPropagation()}
          >
            <h3>Rate ShopPay Customer Service</h3>
            <p>How satisfied are you with the assistance today?</p>
            <div className={styles.cs__modal_stars}>
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  type="button"
                  key={star}
                  className={star <= ratingValue ? styles.filled : ""}
                  onClick={() => setRatingValue(star)}
                  aria-label={`${star} stars`}
                >
                  <AiFillStar />
                </button>
              ))}
            </div>
            <textarea
              placeholder="Optional comment..."
              value={ratingFeedback}
              onChange={(e) => setRatingFeedback(e.target.value)}
            />
            <div className={styles.cs__modal_actions}>
              <button
                type="button"
                onClick={() => setShowRatingModal(false)}
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleSubmitRating}
                disabled={submitting}
              >
                {submitting ? "Saving..." : "Submit Rating"}
              </button>
            </div>
          </div>
        </div>
      )}

      <Footer country={defaultCountry} />
    </div>
  );
}

export async function getServerSideProps(ctx) {
  const { query, req } = ctx;
  const session = await getSession({ req });
  const initialTab = ["chat", "records", "faq"].includes(query.tab)
    ? query.tab
    : "chat";

  let initialOrders = [];
  let initialTickets = [];

  if (session?.user?.id) {
    await db.connectDb();
    [initialOrders, initialTickets] = await Promise.all([
      Order.find({ user: session.user.id })
        .sort({ createdAt: -1 })
        .limit(10)
        .lean(),
      SupportTicket.find({ user: session.user.id })
        .sort({ updatedAt: -1 })
        .lean(),
    ]);
  }

  return {
    props: {
      session: session || null,
      initialTab,
      initialOrders: JSON.parse(JSON.stringify(initialOrders)),
      initialTickets: JSON.parse(JSON.stringify(initialTickets)),
    },
  };
}
