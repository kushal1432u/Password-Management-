"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Plus, X, CreditCard, Trash2, Copy, Eye, EyeOff, Pencil, Lock, ShieldCheck } from "lucide-react";

type PaymentCard = {
  id: string;
  cardHolderName: string;
  cardNumber: string;
  expiryDate: string;
  cvv: string;
  cardType: string;
  nickname: string;
  createdAt: Date;
};

const STORAGE_KEY = "securevault_cards";
const MASTER_PASSWORD_KEY = "securevault_master_password";
const REVEAL_TIMEOUT_MS = 30000;

const CARD_TYPES = ["Visa", "MasterCard", "RuPay", "American Express", "Discover", "Other"];

function loadCardsFromStorage(): PaymentCard[] {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      const parsed = JSON.parse(stored);
      if (Array.isArray(parsed)) {
        return parsed.map((card: PaymentCard) => ({
          ...card,
          createdAt: new Date(card.createdAt),
        }));
      }
    }
  } catch (error) {
    console.error("Failed to load cards:", error);
  }
  return [];
}

function saveCardsToStorage(cards: PaymentCard[]) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(cards));
  } catch (error) {
    console.error("Failed to save cards:", error);
  }
}

function getMasterPassword(): string | null {
  try {
    return localStorage.getItem(MASTER_PASSWORD_KEY);
  } catch {
    return null;
  }
}

function setMasterPassword(password: string): void {
  localStorage.setItem(MASTER_PASSWORD_KEY, password);
}

function verifyMasterPassword(password: string): boolean {
  const stored = getMasterPassword();
  if (!stored) {
    setMasterPassword(password);
    return true;
  }
  return stored === password;
}

function maskCardNumber(number: string): string {
  const cleaned = number.replace(/\s/g, "");
  if (cleaned.length < 4) return "****";
  return "**** **** **** " + cleaned.slice(-4);
}

export default function PaymentCardsPage() {
  const [cards, setCards] = useState<PaymentCard[]>([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [isLoaded, setIsLoaded] = useState(false);
  const [revealedCards, setRevealedCards] = useState<Set<string>>(new Set());
  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [pendingViewCard, setPendingViewCard] = useState<PaymentCard | null>(null);
  const [passwordInput, setPasswordInput] = useState("");
  const [passwordError, setPasswordError] = useState("");
  const [showSetupModal, setShowSetupModal] = useState(false);
  const [setupPassword, setSetupPassword] = useState("");
  const [setupConfirm, setSetupConfirm] = useState("");
  const [setupError, setSetupError] = useState("");
  const timeoutRef = useRef<Record<string, NodeJS.Timeout>>({});
  const [form, setForm] = useState({
    cardHolderName: "",
    cardNumber: "",
    expiryDate: "",
    cvv: "",
    cardType: "Visa",
    nickname: "",
  });
  const [editingId, setEditingId] = useState<string | null>(null);

  useEffect(() => {
    const loadedCards = loadCardsFromStorage();
    setCards(loadedCards);
    setIsLoaded(true);
    
    if (!getMasterPassword()) {
      setShowSetupModal(true);
    }
  }, []);

  useEffect(() => {
    return () => {
      Object.values(timeoutRef.current).forEach(clearTimeout);
    };
  }, []);

  useEffect(() => {
    if (isLoaded) {
      saveCardsToStorage(cards);
    }
  }, [cards, isLoaded]);

  const clearRevealTimeout = (cardId: string) => {
    if (timeoutRef.current[cardId]) {
      clearTimeout(timeoutRef.current[cardId]);
      delete timeoutRef.current[cardId];
    }
  };

  const handleRevealCard = (cardId: string) => {
    clearRevealTimeout(cardId);
    setRevealedCards((prev) => new Set(prev).add(cardId));
    
    timeoutRef.current[cardId] = setTimeout(() => {
      setRevealedCards((prev) => {
        const newSet = new Set(prev);
        newSet.delete(cardId);
        return newSet;
      });
      delete timeoutRef.current[cardId];
    }, REVEAL_TIMEOUT_MS);
  };

  const handleHideCard = (cardId: string) => {
    clearRevealTimeout(cardId);
    setRevealedCards((prev) => {
      const newSet = new Set(prev);
      newSet.delete(cardId);
      return newSet;
    });
  };

  const handleSave = () => {
    const f = form;
    if (!f.cardHolderName.trim() || !f.cardNumber.trim() || !f.expiryDate.trim()) return;

    if (editingId) {
      setCards((prev) =>
        prev.map((card) =>
          card.id === editingId
            ? { ...card, ...f, cardNumber: f.cardNumber.replace(/\s/g, "") }
            : card
        )
      );
    } else {
      const newCard: PaymentCard = {
        id: String(Date.now()),
        ...f,
        cardNumber: f.cardNumber.replace(/\s/g, ""),
        createdAt: new Date(),
      };
      setCards((prev) => [newCard, ...prev]);
    }

    setForm({ cardHolderName: "", cardNumber: "", expiryDate: "", cvv: "", cardType: "Visa", nickname: "" });
    setModalOpen(false);
    setEditingId(null);
  };

  const handleDelete = (id: string) => {
    handleHideCard(id);
    setCards((prev) => prev.filter((c) => c.id !== id));
  };

  const handleEdit = (card: PaymentCard) => {
    setForm({
      cardHolderName: card.cardHolderName,
      cardNumber: card.cardNumber,
      expiryDate: card.expiryDate,
      cvv: card.cvv,
      cardType: card.cardType,
      nickname: card.nickname,
    });
    setEditingId(card.id);
    setModalOpen(true);
  };

  const handleCopy = useCallback((text: string) => {
    navigator.clipboard.writeText(text);
  }, []);

  const handleClose = () => {
    setForm({ cardHolderName: "", cardNumber: "", expiryDate: "", cvv: "", cardType: "Visa", nickname: "" });
    setModalOpen(false);
    setEditingId(null);
  };

  const handleViewClick = (card: PaymentCard) => {
    setPendingViewCard(card);
    setShowPasswordModal(true);
    setPasswordInput("");
    setPasswordError("");
  };

  const handlePasswordVerify = () => {
    if (verifyMasterPassword(passwordInput)) {
      if (pendingViewCard) {
        handleRevealCard(pendingViewCard.id);
      }
      setShowPasswordModal(false);
      setPendingViewCard(null);
      setPasswordInput("");
      setPasswordError("");
    } else {
      setPasswordError("Incorrect master password");
    }
  };

  const handleSetupPassword = () => {
    if (setupPassword.length < 4) {
      setSetupError("Password must be at least 4 characters");
      return;
    }
    if (setupPassword !== setupConfirm) {
      setSetupError("Passwords do not match");
      return;
    }
    setMasterPassword(setupPassword);
    setShowSetupModal(false);
    setSetupPassword("");
    setSetupConfirm("");
    setSetupError("");
  };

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

      {cards.length === 0 ? (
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
                      {card.nickname || card.cardType}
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
                    <p className="text-xs text-slate-400 uppercase">Card Holder</p>
                    <p className={`mt-0.5 text-sm font-medium uppercase tracking-wide transition-all duration-300 ${revealedCards.has(card.id) ? "" : "blur-sm select-none"}`}>
                      {card.cardHolderName}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-slate-400 uppercase">Expires</p>
                    <p className={`mt-0.5 text-sm font-medium transition-all duration-300 ${revealedCards.has(card.id) ? "" : "blur-sm select-none"}`}>
                      {revealedCards.has(card.id) ? card.expiryDate : "**/**"}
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
                    onClick={() => handleViewClick(card)}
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
                    value={form.cardHolderName}
                    onChange={(e) => setForm((f) => ({ ...f, cardHolderName: e.target.value }))}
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
                      value={form.expiryDate}
                      onChange={(e) => setForm((f) => ({ ...f, expiryDate: e.target.value }))}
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
                <div>
                  <label className="mb-1 block text-sm font-medium text-slate-600 dark:text-slate-400">
                    Card Type
                  </label>
                  <select
                    value={form.cardType}
                    onChange={(e) => setForm((f) => ({ ...f, cardType: e.target.value }))}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-slate-800 focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500/20 dark:border-slate-600 dark:bg-slate-700/50 dark:text-slate-200"
                  >
                    {CARD_TYPES.map((type) => (
                      <option key={type} value={type}>{type}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-sm font-medium text-slate-600 dark:text-slate-400">
                    Card Nickname (optional)
                  </label>
                  <input
                    type="text"
                    value={form.nickname}
                    onChange={(e) => setForm((f) => ({ ...f, nickname: e.target.value }))}
                    placeholder="e.g. Personal Visa"
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-slate-800 placeholder-slate-400 focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500/20 dark:border-slate-600 dark:bg-slate-700/50 dark:text-slate-200"
                  />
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

      <AnimatePresence>
        {showPasswordModal && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
            onClick={() => setShowPasswordModal(false)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-sm rounded-xl border border-slate-700 bg-slate-800 p-6 shadow-xl"
            >
              <div className="mb-4 flex items-center justify-center gap-3">
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary-500/20">
                  <ShieldCheck className="h-6 w-6 text-primary-400" />
                </div>
              </div>
              <h2 className="mb-2 text-center text-lg font-semibold text-slate-100">
                Verify Master Password
              </h2>
              <p className="mb-4 text-center text-sm text-slate-400">
                Enter your master password to view card details
              </p>
              
              <div className="space-y-3">
                <div>
                  <input
                    type="password"
                    value={passwordInput}
                    onChange={(e) => setPasswordInput(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && handlePasswordVerify()}
                    placeholder="Enter master password"
                    className="w-full rounded-xl border border-slate-600 bg-slate-700/50 px-4 py-2.5 text-slate-200 placeholder-slate-500 focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500/20"
                    autoFocus
                  />
                </div>
                {passwordError && (
                  <p className="text-center text-sm text-red-400">{passwordError}</p>
                )}
              </div>

              <div className="mt-4 flex gap-3">
                <button
                  onClick={() => setShowPasswordModal(false)}
                  className="flex-1 rounded-lg border border-slate-600 py-2.5 text-sm font-medium text-slate-300 hover:bg-slate-700"
                >
                  Cancel
                </button>
                <button
                  onClick={handlePasswordVerify}
                  className="flex-1 rounded-lg bg-primary-600 py-2.5 text-sm font-medium text-white hover:bg-primary-700"
                >
                  Confirm
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showSetupModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="w-full max-w-sm rounded-xl border border-slate-700 bg-slate-800 p-6 shadow-xl"
            >
              <div className="mb-4 flex items-center justify-center gap-3">
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary-500/20">
                  <Lock className="h-6 w-6 text-primary-400" />
                </div>
              </div>
              <h2 className="mb-2 text-center text-lg font-semibold text-slate-100">
                Set Master Password
              </h2>
              <p className="mb-4 text-center text-sm text-slate-400">
                Create a master password to protect your card details
              </p>
              
              <div className="space-y-3">
                <div>
                  <input
                    type="password"
                    value={setupPassword}
                    onChange={(e) => setSetupPassword(e.target.value)}
                    placeholder="Create master password"
                    className="w-full rounded-xl border border-slate-600 bg-slate-700/50 px-4 py-2.5 text-slate-200 placeholder-slate-500 focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500/20"
                    autoFocus
                  />
                </div>
                <div>
                  <input
                    type="password"
                    value={setupConfirm}
                    onChange={(e) => setSetupConfirm(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && handleSetupPassword()}
                    placeholder="Confirm master password"
                    className="w-full rounded-xl border border-slate-600 bg-slate-700/50 px-4 py-2.5 text-slate-200 placeholder-slate-500 focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500/20"
                  />
                </div>
                {setupError && (
                  <p className="text-center text-sm text-red-400">{setupError}</p>
                )}
              </div>

              <div className="mt-4">
                <button
                  onClick={handleSetupPassword}
                  className="w-full rounded-lg bg-primary-600 py-2.5 text-sm font-medium text-white hover:bg-primary-700"
                >
                  Set Password
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
