"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useAuth } from "@/context/AuthContext";
import { db } from "@/lib/firebase";
import {
  collection,
  query,
  where,
  orderBy,
  getDocs,
  addDoc,
  deleteDoc,
  doc,
  serverTimestamp,
} from "firebase/firestore";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { getMoodEmoji } from "@/lib/utils";
import {
  BookOpen,
  Plus,
  Sparkles,
  Loader2,
  Calendar,
  Trash2,
  ChevronRight,
  PenLine,
  Search,
} from "lucide-react";
import { format } from "date-fns";

export default function JournalPage() {
  const { user } = useAuth();
  const [entries, setEntries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showNewEntry, setShowNewEntry] = useState(false);
  const [selectedEntry, setSelectedEntry] = useState(null);
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [generatingPrompt, setGeneratingPrompt] = useState(false);
  const [aiPrompt, setAiPrompt] = useState("");
  const [emotionAnalysis, setEmotionAnalysis] = useState(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    if (user) {
      fetchEntries();
    }
  }, [user]);

  const fetchEntries = async () => {
    try {
      const entriesQuery = query(
        collection(db, "journals"),
        where("userId", "==", user.uid),
        orderBy("createdAt", "desc")
      );
      const snapshot = await getDocs(entriesQuery);
      const journalEntries = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
        createdAt: doc.data().createdAt?.toDate(),
      }));
      setEntries(journalEntries);
    } catch (error) {
      console.error("Error fetching entries:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleGeneratePrompt = async () => {
    setGeneratingPrompt(true);
    try {
      const response = await fetch("/api/journal/prompt", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mood: "neutral",
          recentEntries: entries.slice(0, 3).map((e) => e.title),
        }),
      });

      if (response.ok) {
        const data = await response.json();
        setAiPrompt(data.prompt);
      }
    } catch (error) {
      console.error("Error generating prompt:", error);
    } finally {
      setGeneratingPrompt(false);
    }
  };

  const handleAnalyzeEmotion = async () => {
    if (!content.trim()) return;

    setAnalyzing(true);
    try {
      const response = await fetch("/api/emotion/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: content }),
      });

      if (response.ok) {
        const data = await response.json();
        setEmotionAnalysis(data);
      }
    } catch (error) {
      console.error("Error analyzing emotion:", error);
    } finally {
      setAnalyzing(false);
    }
  };

  const handleSubmit = async () => {
    if (!title.trim() || !content.trim() || submitting) return;

    setSubmitting(true);
    try {
      await addDoc(collection(db, "journals"), {
        userId: user.uid,
        title: title.trim(),
        content: content.trim(),
        emotionAnalysis: emotionAnalysis || null,
        createdAt: serverTimestamp(),
      });

      setTitle("");
      setContent("");
      setEmotionAnalysis(null);
      setAiPrompt("");
      setShowNewEntry(false);
      fetchEntries();
    } catch (error) {
      console.error("Error saving entry:", error);
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (entryId) => {
    if (!confirm("Are you sure you want to delete this entry?")) return;

    try {
      await deleteDoc(doc(db, "journals", entryId));
      setEntries((prev) => prev.filter((e) => e.id !== entryId));
      setSelectedEntry(null);
    } catch (error) {
      console.error("Error deleting entry:", error);
    }
  };

  const filteredEntries = entries.filter(
    (entry) =>
      entry.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      entry.content.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="max-w-6xl mx-auto space-y-8 pt-12 lg:pt-0">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-center justify-between"
      >
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Journal</h1>
          <p className="text-gray-600 dark:text-gray-400">
            Express your thoughts and feelings freely
          </p>
        </div>
        <Button
          onClick={() => setShowNewEntry(true)}
          className="bg-gradient-to-r from-violet-500 to-teal-500"
        >
          <Plus className="w-4 h-4 mr-2" />
          New Entry
        </Button>
      </motion.div>

      {/* Search */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
      >
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <Input
            placeholder="Search your journal entries..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10"
          />
        </div>
      </motion.div>

      {/* New Entry Form */}
      <AnimatePresence>
        {showNewEntry && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
          >
            <Card className="border-0 shadow-lg">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle>New Journal Entry</CardTitle>
                    <CardDescription>Write about your day, thoughts, or feelings</CardDescription>
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={handleGeneratePrompt}
                    disabled={generatingPrompt}
                  >
                    {generatingPrompt ? (
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    ) : (
                      <Sparkles className="w-4 h-4 mr-2" />
                    )}
                    Get AI Prompt
                  </Button>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                {aiPrompt && (
                  <motion.div
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="p-4 rounded-lg bg-violet-50 dark:bg-violet-900/20 border border-violet-200 dark:border-violet-800"
                  >
                    <p className="text-sm text-violet-700 dark:text-violet-300">
                      <Sparkles className="w-4 h-4 inline mr-2" />
                      {aiPrompt}
                    </p>
                  </motion.div>
                )}

                <Input
                  placeholder="Give your entry a title..."
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                />

                <Textarea
                  placeholder="Start writing..."
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  className="min-h-[200px]"
                />

                {emotionAnalysis && (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="p-4 rounded-lg bg-teal-50 dark:bg-teal-900/20 border border-teal-200 dark:border-teal-800"
                  >
                    <div className="flex items-center gap-3 mb-2">
                      <span className="text-2xl">{getMoodEmoji(emotionAnalysis.primaryEmotion)}</span>
                      <div>
                        <p className="font-medium capitalize">{emotionAnalysis.primaryEmotion}</p>
                        <p className="text-sm text-gray-500">
                          Intensity: {emotionAnalysis.intensity}/10
                        </p>
                      </div>
                    </div>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      {emotionAnalysis.summary}
                    </p>
                  </motion.div>
                )}

                <div className="flex gap-3">
                  <Button
                    variant="outline"
                    onClick={handleAnalyzeEmotion}
                    disabled={analyzing || !content.trim()}
                  >
                    {analyzing ? (
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    ) : (
                      <Sparkles className="w-4 h-4 mr-2" />
                    )}
                    Analyze Emotions
                  </Button>
                  <div className="flex-1" />
                  <Button variant="ghost" onClick={() => setShowNewEntry(false)}>
                    Cancel
                  </Button>
                  <Button
                    onClick={handleSubmit}
                    disabled={submitting || !title.trim() || !content.trim()}
                    className="bg-gradient-to-r from-violet-500 to-teal-500"
                  >
                    {submitting ? (
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    ) : (
                      <PenLine className="w-4 h-4 mr-2" />
                    )}
                    Save Entry
                  </Button>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Entries Grid */}
      {loading ? (
        <div className="flex items-center justify-center py-12">
          <Loader2 className="w-8 h-8 animate-spin text-violet-500" />
        </div>
      ) : filteredEntries.length > 0 ? (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2 }}
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4"
        >
          {filteredEntries.map((entry, index) => (
            <motion.div
              key={entry.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
            >
              <Card
                className="border-0 shadow-md hover:shadow-lg transition-shadow cursor-pointer h-full"
                onClick={() => setSelectedEntry(entry)}
              >
                <CardHeader className="pb-2">
                  <div className="flex items-start justify-between">
                    <div className="flex-1 min-w-0">
                      <CardTitle className="text-lg truncate">{entry.title}</CardTitle>
                      <CardDescription className="flex items-center gap-1">
                        <Calendar className="w-3 h-3" />
                        {entry.createdAt ? format(entry.createdAt, "MMM d, yyyy") : "Just now"}
                      </CardDescription>
                    </div>
                    {entry.emotionAnalysis && (
                      <span className="text-xl">
                        {getMoodEmoji(entry.emotionAnalysis.primaryEmotion)}
                      </span>
                    )}
                  </div>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-gray-600 dark:text-gray-400 line-clamp-3">
                    {entry.content}
                  </p>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </motion.div>
      ) : (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="text-center py-16"
        >
          <BookOpen className="w-16 h-16 mx-auto text-gray-300 dark:text-gray-600 mb-4" />
          <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
            {searchQuery ? "No entries found" : "Start Your Journal"}
          </h3>
          <p className="text-gray-500 mb-4">
            {searchQuery
              ? "Try a different search term"
              : "Writing helps process emotions and gain clarity"}
          </p>
          {!searchQuery && (
            <Button onClick={() => setShowNewEntry(true)}>
              <Plus className="w-4 h-4 mr-2" />
              Write First Entry
            </Button>
          )}
        </motion.div>
      )}

      {/* Entry Detail Dialog */}
      <Dialog open={!!selectedEntry} onOpenChange={() => setSelectedEntry(null)}>
        <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
          {selectedEntry && (
            <>
              <DialogHeader>
                <div className="flex items-start justify-between">
                  <div>
                    <DialogTitle className="text-xl">{selectedEntry.title}</DialogTitle>
                    <DialogDescription>
                      {selectedEntry.createdAt
                        ? format(selectedEntry.createdAt, "MMMM d, yyyy 'at' h:mm a")
                        : "Just now"}
                    </DialogDescription>
                  </div>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="text-red-500 hover:text-red-600 hover:bg-red-50"
                    onClick={() => handleDelete(selectedEntry.id)}
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              </DialogHeader>

              {selectedEntry.emotionAnalysis && (
                <div className="p-4 rounded-lg bg-gray-50 dark:bg-gray-800/50 mb-4">
                  <div className="flex items-center gap-3">
                    <span className="text-3xl">
                      {getMoodEmoji(selectedEntry.emotionAnalysis.primaryEmotion)}
                    </span>
                    <div>
                      <p className="font-medium capitalize">
                        {selectedEntry.emotionAnalysis.primaryEmotion}
                      </p>
                      <p className="text-sm text-gray-500">
                        {selectedEntry.emotionAnalysis.summary}
                      </p>
                    </div>
                  </div>
                </div>
              )}

              <div className="prose dark:prose-invert max-w-none">
                <p className="whitespace-pre-wrap">{selectedEntry.content}</p>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
