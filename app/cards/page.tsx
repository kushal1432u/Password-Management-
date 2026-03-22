"use client";

import { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { Plus, X, CreditCard, Trash2, Copy, Eye, EyeOff, Pencil, Lock } from "lucide-react";
import { useAuth } from "@/components/auth/AuthProvider";
import Link from "next/link";

type PaymentCard = {
  id: string;
  cardHolder: string;
  cardNumber: string;
  expiry: string;
  cvv: string;
  createdAt: string;
  updatedAt: string;
};

function maskCardNumber(number: string): string {
  const cleaned = number.replace(/\s/g, "");
  if (cleaned.length < 4) return "****";
  return "**** **** **** " + cleaned.slice(-4);
}

export default function PaymentCardsPage() {
  const router = useRouter();
  const { isAuthenticated, isLoading } = useAuth();
  const [cards, setCards] = useState<PaymentCard[]>([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [isLoaded, setIsLoaded] = useState(false);
  const [loadingData, setLoadingData] = useState(true); // Separate loading state for cards data
  const [revealedCards, setRevealedCards] = useState<Set<string>>(new Set());

  // Redirect to login if not authenticated
  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      router.replace("/login");
    }
  }, [isAuthenticated, isLoading, router]);
  const [form, setForm] = useState({
    cardHolder: "",
    cardNumber: "",
    expiry: "",
    cvv: "",
  });
  const [editingId, setEditingId] = useState<string | null>(null);
  const [masterKeyModalOpen, setMasterKeyModalOpen] = useState(false);
  const [masterKeyInput, setMasterKeyInput] = useState("");
  const [masterKeyError, setMasterKeyError] = useState("");
  const [pendingCardId, setPendingCardId] = useState<string | null>(null);
  const [masterKeyVerified, setMasterKeyVerified] = useState(false);
  const [showMasterCode, setShowMasterCode] = useState(false);

  const fetchCards = useCallback(async () => {
    setLoadingData(true);
    try {
      const token = localStorage.getItem("securevault_token");
      const res = await fetch("/api/cards", {
        headers: { Authorization: `Bearer ${token}` },
        priority: "high" as RequestInit["priority"],
      });
      if (res.ok) {
        const data = await res.json();
        setCards(data);
      }
    } catch (error) {
      console.error("Failed to fetch cards:", error);
    } finally {
      setLoadingData(false);
    }
  }, []);

  useEffect(() => {
    if (isAuthenticated && !isLoading) {
      fetchCards();
      setIsLoaded(true);
    }
  }, [isAuthenticated, isLoading, fetchCards]);

  const handleRevealCard = (cardId: string) => {
    if (!masterKeyVerified) {
      setPendingCardId(cardId);
      setMasterKeyModalOpen(true);
      setMasterKeyError("");
      setMasterKeyInput("");
    } else {
      setRevealedCards((prev) => new Set(prev).add(cardId));
    }
  };

  const handleHideCard = (cardId: string) => {
    setRevealedCards((prev) => {
      const newSet = new Set(prev);
      newSet.delete(cardId);
      return newSet;
    });
  };

  const handleVerifyMasterKey = async () => {
    if (!masterKeyInput.trim()) {
      setMasterKeyError("Master code is required");
      return;
    }

    console.log("Verifying master code:", masterKeyInput, "Length:", masterKeyInput.length);

    try {
      const token = localStorage.getItem("securevault_token");
      const res = await fetch("/api/vault/verify-master-key", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ masterKey: masterKeyInput }),
      });

      console.log("Verify response status:", res.status);

      if (res.ok) {
        setMasterKeyVerified(true);
        setMasterKeyModalOpen(false);
        if (pendingCardId) {
          setRevealedCards((prev) => new Set(prev).add(pendingCardId));
          setPendingCardId(null);
        }
        setMasterKeyInput("");
      } else {
        const errorData = await res.json();
        console.log("Error response:", errorData);
        setMasterKeyError(errorData.error || "Invalid master code. Please try again.");
      }
    } catch (error) {
      setMasterKeyError("Failed to verify master code");
      console.error("Failed to verify master key:", error);
    }
  };

  const handleSave = async () => {
    const f = form;
    if (!f.cardHolder.trim() || !f.cardNumber.trim() || !f.expiry.trim() || !f.cvv.trim()) return;

    try {
      const token = localStorage.getItem("securevault_token");
      const res = await fetch("/api/cards", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(f),
      });
      if (res.ok) {
        const data = await res.json();
        if (editingId) {
          setCards((prev) =>
            prev.map((card) =>
              card.id === editingId
                ? { ...card, ...data }
                : card
            )
          );
        } else {
          setCards((prev) => [data, ...prev]);
        }
        setForm({ cardHolder: "", cardNumber: "", expiry: "", cvv: "" });
        setModalOpen(false);
        setEditingId(null);
      }
    } catch (error) {
      console.error("Failed to save card:", error);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      const token = localStorage.getItem("securevault_token");
      const res = await fetch(`/api/cards/${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        handleHideCard(id);
        setCards((prev) => prev.filter((c) => c.id !== id));
      }
    } catch (error) {
      console.error("Failed to delete card:", error);
    }
  };

  const handleEdit = (card: PaymentCard) => {
    setForm({
      cardHolder: card.cardHolder,
      cardNumber: card.cardNumber,
      expiry: card.expiry,
      cvv: card.cvv,
    });
    setEditingId(card.id);
    setModalOpen(true);
  };

  const handleCopy = useCallback((text: string) => {
    navigator.clipboard.writeText(text);
  }, []);

  const handleClose = () => {
    setForm({ cardHolder: "", cardNumber: "", expiry: "", cvv: "" });
    setModalOpen(false);
    setEditingId(null);
  };

  // Skeleton Loader Component for Cards
  const CardSkeletonLoader = () => (
    <div className="rounded-xl bg-gradient-to-br from-slate-800 to-slate-900 p-5 animate-pulse">
      <div className="space-y-4">
        <div className="h-3 w-1/3 rounded bg-slate-700"></div>
        <div className="h-6 w-2/3 rounded bg-slate-700"></div>
        <div className="h-8 w-full rounded bg-slate-700"></div>
        <div className="flex justify-between pt-4">
          <div className="h-8 w-12 rounded bg-slate-700"></div>
          <div className="h-8 w-12 rounded bg-slate-700"></div>
        </div>
      </div>
    </div>
  );

  if (isLoading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary-200 border-t-primary-600"></div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="mx-auto max-w-2xl">
        <div className="glass-card overflow-hidden p-8 text-center">
          <h1 className="text-2xl font-bold text-slate-800 dark:text-slate-100">
            Payment Cards
          </h1>
          <p className="mt-2 text-slate-600 dark:text-slate-400">
            Please log in to view and manage your payment cards.
          </p>
          <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
            <Link
              href="/login"
              className="rounded-xl bg-primary-600 px-6 py-2.5 text-sm font-semibold text-white shadow-lg shadow-primary-500/30 hover:bg-primary-700"
            >
              Login
            </Link>
            <Link
              href="/signup"
              className="rounded-xl border border-slate-200 bg-white/60 px-6 py-2.5 text-sm font-semibold text-slate-700 hover:bg-white dark:border-slate-700 dark:bg-slate-800/60 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              Create account
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-6"
    >
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-800 dark:text-slate-100">
            Payment Cards
          </h1>
          <p className="mt-1 text-slate-600 dark:text-slate-400">
            Securely store payment card details for autofill.
          </p>
        </div>
        <button
          onClick={() => setModalOpen(true)}
          className="inline-flex items-center gap-2 rounded-xl bg-primary-600 px-4 py-2.5 text-sm font-medium text-white shadow-lg shadow-primary-500/30 hover:bg-primary-700"
        >
          <Plus className="h-4 w-4" />
          Add Card
        </button>
      </div>

      {loadingData ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6 pb-24">
          <CardSkeletonLoader />
          <CardSkeletonLoader />
          <CardSkeletonLoader />
        </div>
      ) : cards.length === 0 ? (
        <div className="rounded-2xl border-2 border-dashed border-slate-200 bg-slate-50/50 py-16 text-center dark:border-slate-600 dark:bg-slate-800/30">
          <CreditCard className="mx-auto h-12 w-12 text-slate-300 dark:text-slate-600" />
          <p className="mt-4 text-slate-500 dark:text-slate-400">
            No payment cards saved
          </p>
          <button
            onClick={() => setModalOpen(true)}
            className="mt-4 inline-flex items-center gap-2 rounded-xl bg-primary-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-primary-700"
          >
            <Plus className="h-4 w-4" />
            Add Card
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6 pb-24">
          {cards.map((card) => (
            <motion.div
              key={card.id}
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="group relative overflow-hidden rounded-xl bg-gradient-to-br from-slate-800 to-slate-900 p-5 text-white shadow-lg"
            >
              <div className="absolute -right-8 -top-8 h-24 w-24 rounded-full bg-primary-500/20 pointer-events-none"></div>
              <div className="absolute -bottom-12 -left-12 h-32 w-32 rounded-full bg-primary-500/10 pointer-events-none"></div>
              
              <div className="relative">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-xs text-slate-400 uppercase tracking-wider">
                      {card.cardHolder}
                    </p>
                    <p className={`mt-1 font-mono text-lg font-semibold tracking-wider transition-all duration-300 ${revealedCards.has(card.id) ? "" : "blur-sm select-none"}`}>
                      {revealedCards.has(card.id) ? card.cardNumber.match(/.{1,4}/g)?.join(" ") || card.cardNumber : maskCardNumber(card.cardNumber)}
                    </p>
                  </div>
                  <div className="flex h-10 w-14 items-center justify-center rounded-lg bg-white/10">
                    <CreditCard className="h-6 w-6 text-primary-400" />
                  </div>
                </div>

                <div className="mt-6 flex items-end justify-between">
                  <div>
                    <p className="text-xs text-slate-400 uppercase">CVV</p>
                    <p className={`mt-0.5 text-sm font-medium transition-all duration-300 ${revealedCards.has(card.id) ? "" : "blur-sm select-none"}`}>
                      {revealedCards.has(card.id) ? card.cvv : "***"}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-slate-400 uppercase">Expires</p>
                    <p className="mt-0.5 text-sm font-medium">
                      {card.expiry}
                    </p>
                  </div>
                </div>
              </div>

              <div className="mt-4 flex items-center gap-2 border-t border-white/10 pt-3">
                {revealedCards.has(card.id) ? (
                  <button
                    onClick={() => handleHideCard(card.id)}
                    className="flex items-center gap-1 rounded-lg px-2 py-1.5 text-xs font-medium text-primary-400 hover:bg-primary-500/20"
                  >
                    <EyeOff className="h-3.5 w-3.5" />
                    Hide
                  </button>
                ) : (
                  <button
                    onClick={() => handleRevealCard(card.id)}
                    className="flex items-center gap-1 rounded-lg px-2 py-1.5 text-xs font-medium text-slate-300 hover:bg-white/10"
                  >
                    <Eye className="h-3.5 w-3.5" />
                    View
                  </button>
                )}
                <button
                  onClick={() => handleCopy(card.cardNumber)}
                  className="flex items-center gap-1 rounded-lg px-2 py-1.5 text-xs font-medium text-slate-300 hover:bg-white/10"
                >
                  <Copy className="h-3.5 w-3.5" />
                  Copy
                </button>
                <button
                  onClick={() => handleEdit(card)}
                  className="flex items-center gap-1 rounded-lg px-2 py-1.5 text-xs font-medium text-slate-300 hover:bg-white/10"
                >
                  <Pencil className="h-3.5 w-3.5" />
                  Edit
                </button>
                <button
                  onClick={() => handleDelete(card.id)}
                  className="flex items-center gap-1 rounded-lg px-2 py-1.5 text-xs font-medium text-red-400 hover:bg-red-500/20"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Delete
                </button>
              </div>
            </motion.div>
          ))}
        </div>
      )}

      <AnimatePresence>
        {masterKeyModalOpen && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4"
            onClick={() => {
              setMasterKeyModalOpen(false);
              setMasterKeyInput("");
              setMasterKeyError("");
              setPendingCardId(null);
            }}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-sm rounded-xl border border-slate-200 bg-white p-6 shadow-xl dark:border-slate-700 dark:bg-slate-800"
            >
              <div className="mb-4 flex justify-center">
                <div className="rounded-full bg-primary-100 p-3 dark:bg-primary-900/50">
                  <Lock className="h-6 w-6 text-primary-600 dark:text-primary-400" />
                </div>
              </div>
              <h2 className="mb-2 text-center text-lg font-semibold text-slate-800 dark:text-slate-100">
                Verify Master Code
              </h2>
              <p className="mb-4 text-center text-sm text-slate-600 dark:text-slate-400">
                Enter your 6-digit master code to view card details.
              </p>

              <input
                type={showMasterCode ? "text" : "password"}
                value={masterKeyInput}
                onChange={(e) => setMasterKeyInput(e.target.value.replace(/\D/g, "").slice(0, 6))}
                onKeyPress={(e) => {
                  if (e.key === "Enter") {
                    handleVerifyMasterKey();
                  }
                }}
                placeholder="000000"
                maxLength={6}
                className="w-full rounded-lg border border-slate-200 bg-slate-50 px-4 py-2.5 text-center font-mono text-lg letter-spacing-wider text-slate-800 placeholder-slate-400 focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500/20 dark:border-slate-600 dark:bg-slate-700/50 dark:text-slate-200"
                autoFocus
              />

              <div className="mt-2 flex justify-end">
                <button
                  onClick={() => setShowMasterCode(!showMasterCode)}
                  className="flex items-center gap-1 rounded text-xs font-medium text-primary-600 hover:text-primary-700 dark:text-primary-400"
                >
                  {showMasterCode ? (
                    <>
                      <EyeOff className="h-3.5 w-3.5" />
                      Hide
                    </>
                  ) : (
                    <>
                      <Eye className="h-3.5 w-3.5" />
                      Show
                    </>
                  )}
                </button>
              </div>

              {masterKeyError && (
                <p className="mt-2 text-sm text-red-600 dark:text-red-400">
                  {masterKeyError}
                </p>
              )}

              <div className="mt-6 flex gap-3">
                <button
                  onClick={() => {
                    setMasterKeyModalOpen(false);
                    setMasterKeyInput("");
                    setMasterKeyError("");
                    setPendingCardId(null);
                  }}
                  className="flex-1 rounded-lg border border-slate-200 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50 dark:border-slate-600 dark:text-slate-300 dark:hover:bg-slate-700"
                >
                  Cancel
                </button>
                <button
                  onClick={handleVerifyMasterKey}
                  className="flex-1 rounded-lg bg-primary-600 py-2.5 text-sm font-medium text-white transition hover:bg-primary-700"
                >
                  Verify
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {modalOpen && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4"
            onClick={handleClose}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-md rounded-xl border border-slate-200 bg-white p-6 shadow-xl dark:border-slate-700 dark:bg-slate-800 max-h-[90vh] overflow-y-auto scrollbar-thin scrollbar-thumb-indigo-500"
            >
              <div className="mb-6 flex items-center justify-between">
                <h2 className="text-xl font-semibold text-slate-800 dark:text-slate-100">
                  {editingId ? "Edit Card" : "Add Payment Card"}
                </h2>
                <button
                  onClick={handleClose}
                  className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-slate-700 dark:hover:text-slate-300"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="mb-1 block text-sm font-medium text-slate-600 dark:text-slate-400">
                    Card Holder Name
                  </label>
                  <input
                    type="text"
                    value={form.cardHolder}
                    onChange={(e) => setForm((f) => ({ ...f, cardHolder: e.target.value }))}
                    placeholder="John Doe"
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-slate-800 placeholder-slate-400 focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500/20 dark:border-slate-600 dark:bg-slate-700/50 dark:text-slate-200"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-sm font-medium text-slate-600 dark:text-slate-400">
                    Card Number
                  </label>
                  <input
                    type="text"
                    value={form.cardNumber}
                    onChange={(e) => setForm((f) => ({ ...f, cardNumber: e.target.value }))}
                    placeholder="1234 5678 9012 3456"
                    maxLength={19}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 font-mono text-slate-800 placeholder-slate-400 focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500/20 dark:border-slate-600 dark:bg-slate-700/50 dark:text-slate-200"
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="mb-1 block text-sm font-medium text-slate-600 dark:text-slate-400">
                      Expiry Date
                    </label>
                    <input
                      type="text"
                      value={form.expiry}
                      onChange={(e) => setForm((f) => ({ ...f, expiry: e.target.value }))}
                      placeholder="MM/YY"
                      maxLength={5}
                      className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-slate-800 placeholder-slate-400 focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500/20 dark:border-slate-600 dark:bg-slate-700/50 dark:text-slate-200"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-sm font-medium text-slate-600 dark:text-slate-400">
                      CVV
                    </label>
                    <input
                      type="text"
                      value={form.cvv}
                      onChange={(e) => setForm((f) => ({ ...f, cvv: e.target.value }))}
                      placeholder="123"
                      maxLength={4}
                      className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-slate-800 placeholder-slate-400 focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500/20 dark:border-slate-600 dark:bg-slate-700/50 dark:text-slate-200"
                    />
                  </div>
                </div>
              </div>

              <div className="mt-6 flex gap-3">
                <button
                  onClick={handleClose}
                  className="flex-1 rounded-xl border border-slate-200 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50 dark:border-slate-600 dark:text-slate-300 dark:hover:bg-slate-700"
                >
                  Cancel
                </button>
                <button
                  onClick={handleSave}
                  className="flex-1 rounded-xl bg-primary-600 py-2.5 text-sm font-medium text-white shadow-lg shadow-primary-500/30 transition hover:bg-primary-700"
                >
                  {editingId ? "Update Card" : "Save Card"}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
