"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { useAuth } from "@/context/AuthContext";
import { db } from "@/lib/firebase";
import { collection, query, where, orderBy, limit, getDocs, addDoc, serverTimestamp } from "firebase/firestore";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { getGreeting, getMoodEmoji, formatDate } from "@/lib/utils";
import {
  Smile,
  Meh,
  Frown,
  CloudRain,
  Angry,
  Sun,
  TrendingUp,
  BookOpen,
  Dumbbell,
  MessageCircle,
  ChevronRight,
  Sparkles,
} from "lucide-react";
import Link from "next/link";

const moods = [
  { name: "happy", label: "Happy", icon: Smile, color: "bg-green-500", hoverColor: "hover:bg-green-600" },
  { name: "calm", label: "Calm", icon: Sun, color: "bg-blue-500", hoverColor: "hover:bg-blue-600" },
  { name: "neutral", label: "Neutral", icon: Meh, color: "bg-gray-500", hoverColor: "hover:bg-gray-600" },
  { name: "anxious", label: "Anxious", icon: CloudRain, color: "bg-yellow-500", hoverColor: "hover:bg-yellow-600" },
  { name: "sad", label: "Sad", icon: Frown, color: "bg-indigo-500", hoverColor: "hover:bg-indigo-600" },
  { name: "angry", label: "Angry", icon: Angry, color: "bg-red-500", hoverColor: "hover:bg-red-600" },
];

const quickActions = [
  { name: "Track Mood", href: "/dashboard/mood", icon: TrendingUp, color: "from-violet-500 to-purple-500" },
  { name: "Write Journal", href: "/dashboard/journal", icon: BookOpen, color: "from-blue-500 to-cyan-500" },
  { name: "Exercises", href: "/dashboard/exercises", icon: Dumbbell, color: "from-green-500 to-emerald-500" },
  { name: "AI Chat", href: "/dashboard/chat", icon: MessageCircle, color: "from-orange-500 to-amber-500" },
];

export default function DashboardPage() {
  const { user } = useAuth();
  const [todayMood, setTodayMood] = useState(null);
  const [moodHistory, setMoodHistory] = useState([]);
  const [streak, setStreak] = useState(0);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (user) {
      fetchMoodData();
    }
  }, [user]);

  const fetchMoodData = async () => {
    try {
      const today = new Date();
      today.setHours(0, 0, 0, 0);

      // Check if mood already logged today
      const todayQuery = query(
        collection(db, "moods"),
        where("userId", "==", user.uid),
        where("createdAt", ">=", today),
        limit(1)
      );
      const todaySnapshot = await getDocs(todayQuery);
      if (!todaySnapshot.empty) {
        setTodayMood(todaySnapshot.docs[0].data().mood);
      }

      // Get mood history for the week
      const weekAgo = new Date();
      weekAgo.setDate(weekAgo.getDate() - 7);
      const historyQuery = query(
        collection(db, "moods"),
        where("userId", "==", user.uid),
        where("createdAt", ">=", weekAgo),
        orderBy("createdAt", "desc")
      );
      const historySnapshot = await getDocs(historyQuery);
      const history = historySnapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      }));
      setMoodHistory(history);

      // Calculate streak
      calculateStreak(history);
    } catch (error) {
      console.error("Error fetching mood data:", error);
    } finally {
      setLoading(false);
    }
  };

  const calculateStreak = (history) => {
    let currentStreak = 0;
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    for (let i = 0; i < 30; i++) {
      const checkDate = new Date(today);
      checkDate.setDate(checkDate.getDate() - i);
      checkDate.setHours(0, 0, 0, 0);

      const hasEntry = history.some((entry) => {
        const entryDate = entry.createdAt?.toDate?.() || new Date(entry.createdAt);
        entryDate.setHours(0, 0, 0, 0);
        return entryDate.getTime() === checkDate.getTime();
      });

      if (hasEntry) {
        currentStreak++;
      } else if (i > 0) {
        break;
      }
    }

    setStreak(currentStreak);
  };

  const handleMoodSelect = async (mood) => {
    if (todayMood || submitting) return;

    setSubmitting(true);
    try {
      await addDoc(collection(db, "moods"), {
        userId: user.uid,
        mood: mood.name,
        createdAt: serverTimestamp(),
      });
      setTodayMood(mood.name);
      setStreak((prev) => prev + 1);
    } catch (error) {
      console.error("Error saving mood:", error);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto space-y-8 pt-12 lg:pt-0">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="space-y-2"
      >
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
          {getGreeting()}, {user?.displayName?.split(" ")[0] || "there"}!
        </h1>
        <p className="text-gray-600 dark:text-gray-400">{formatDate(new Date())}</p>
      </motion.div>

      {/* Daily Check-in Card */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
      >
        <Card className="border-0 shadow-lg bg-gradient-to-br from-violet-500/10 via-white to-teal-500/10 dark:from-violet-500/20 dark:via-gray-900 dark:to-teal-500/20">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-xl">Daily Emotional Check-in</CardTitle>
                <CardDescription>
                  {todayMood
                    ? "You've already checked in today. Great job!"
                    : "How are you feeling right now?"}
                </CardDescription>
              </div>
              <div className="flex items-center gap-2 px-4 py-2 rounded-full bg-violet-100 dark:bg-violet-900/30">
                <Sparkles className="w-4 h-4 text-violet-600 dark:text-violet-400" />
                <span className="text-sm font-medium text-violet-600 dark:text-violet-400">
                  {streak} day streak
                </span>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            {todayMood ? (
              <div className="flex items-center gap-4 p-4 rounded-xl bg-white/50 dark:bg-gray-800/50">
                <div className="text-4xl">{getMoodEmoji(todayMood)}</div>
                <div>
                  <p className="font-medium text-gray-900 dark:text-white capitalize">
                    Feeling {todayMood}
                  </p>
                  <p className="text-sm text-gray-500">Logged today</p>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-3 md:grid-cols-6 gap-3">
                {moods.map((mood, index) => (
                  <motion.button
                    key={mood.name}
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: index * 0.05 }}
                    onClick={() => handleMoodSelect(mood)}
                    disabled={submitting}
                    className={`flex flex-col items-center gap-2 p-4 rounded-xl ${mood.color} ${mood.hoverColor} text-white transition-all duration-200 hover:scale-105 disabled:opacity-50`}
                  >
                    <mood.icon className="w-8 h-8" />
                    <span className="text-sm font-medium">{mood.label}</span>
                  </motion.button>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </motion.div>

      {/* Quick Actions */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
      >
        <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Quick Actions</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {quickActions.map((action, index) => (
            <Link key={action.name} href={action.href}>
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 + index * 0.05 }}
                whileHover={{ scale: 1.02 }}
                className={`p-6 rounded-xl bg-gradient-to-br ${action.color} text-white cursor-pointer shadow-lg`}
              >
                <action.icon className="w-8 h-8 mb-3" />
                <p className="font-medium">{action.name}</p>
              </motion.div>
            </Link>
          ))}
        </div>
      </motion.div>

      {/* Stats Grid */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        className="grid grid-cols-1 md:grid-cols-3 gap-6"
      >
        {/* Weekly Mood Summary */}
        <Card className="border-0 shadow-lg">
          <CardHeader>
            <CardTitle className="text-lg">This Week</CardTitle>
            <CardDescription>Your mood distribution</CardDescription>
          </CardHeader>
          <CardContent>
            {moodHistory.length > 0 ? (
              <div className="space-y-3">
                {moods.slice(0, 4).map((mood) => {
                  const count = moodHistory.filter((h) => h.mood === mood.name).length;
                  const percentage = (count / moodHistory.length) * 100;
                  return (
                    <div key={mood.name} className="space-y-1">
                      <div className="flex justify-between text-sm">
                        <span className="capitalize">{mood.label}</span>
                        <span className="text-gray-500">{count}</span>
                      </div>
                      <Progress value={percentage} className="h-2" />
                    </div>
                  );
                })}
              </div>
            ) : (
              <p className="text-sm text-gray-500 text-center py-4">
                No mood data yet. Start tracking!
              </p>
            )}
          </CardContent>
        </Card>

        {/* Recent Journal */}
        <Card className="border-0 shadow-lg">
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle className="text-lg">Journal</CardTitle>
              <CardDescription>Recent entries</CardDescription>
            </div>
            <Link href="/dashboard/journal">
              <Button variant="ghost" size="sm">
                <ChevronRight className="w-4 h-4" />
              </Button>
            </Link>
          </CardHeader>
          <CardContent>
            <div className="text-center py-4">
              <BookOpen className="w-12 h-12 mx-auto text-gray-300 dark:text-gray-600 mb-2" />
              <p className="text-sm text-gray-500">Start journaling to see entries here</p>
              <Link href="/dashboard/journal">
                <Button variant="link" size="sm" className="mt-2">
                  Write your first entry
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>

        {/* Wellness Tips */}
        <Card className="border-0 shadow-lg bg-gradient-to-br from-teal-50 to-cyan-50 dark:from-teal-900/20 dark:to-cyan-900/20">
          <CardHeader>
            <CardTitle className="text-lg">Daily Tip</CardTitle>
            <CardDescription>For your wellness</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <p className="text-sm text-gray-700 dark:text-gray-300">
                Take a few minutes today to practice deep breathing. Inhale for 4 counts, hold for 4,
                and exhale for 4. This simple exercise can help reduce stress and anxiety.
              </p>
              <Link href="/dashboard/exercises">
                <Button variant="outline" size="sm" className="w-full">
                  Try Breathing Exercise
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}
