"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { useAuth } from "@/context/AuthContext";
import { db } from "@/lib/firebase";
import { collection, query, where, orderBy, getDocs, addDoc, serverTimestamp } from "firebase/firestore";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { getMoodEmoji, getMoodColor } from "@/lib/utils";
import {
  Smile,
  Meh,
  Frown,
  CloudRain,
  Angry,
  Sun,
  TrendingUp,
  TrendingDown,
  Minus,
  Loader2,
  Calendar,
  Brain,
} from "lucide-react";
import { format, subDays, startOfDay, endOfDay } from "date-fns";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  AreaChart,
  Area,
} from "recharts";

const moods = [
  { name: "happy", label: "Happy", icon: Smile, color: "bg-green-500", value: 5 },
  { name: "calm", label: "Calm", icon: Sun, color: "bg-blue-500", value: 4 },
  { name: "neutral", label: "Neutral", icon: Meh, color: "bg-gray-500", value: 3 },
  { name: "anxious", label: "Anxious", icon: CloudRain, color: "bg-yellow-500", value: 2 },
  { name: "sad", label: "Sad", icon: Frown, color: "bg-indigo-500", value: 1 },
  { name: "angry", label: "Angry", icon: Angry, color: "bg-red-500", value: 0 },
];

const moodToValue = {
  happy: 5,
  calm: 4,
  neutral: 3,
  anxious: 2,
  sad: 1,
  angry: 0,
};

export default function MoodTrackerPage() {
  const { user } = useAuth();
  const [selectedMood, setSelectedMood] = useState(null);
  const [note, setNote] = useState("");
  const [moodHistory, setMoodHistory] = useState([]);
  const [chartData, setChartData] = useState([]);
  const [prediction, setPrediction] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [predicting, setPredicting] = useState(false);

  useEffect(() => {
    if (user) {
      fetchMoodHistory();
    }
  }, [user]);

  const fetchMoodHistory = async () => {
    try {
      const thirtyDaysAgo = subDays(new Date(), 30);
      const moodQuery = query(
        collection(db, "moods"),
        where("userId", "==", user.uid),
        where("createdAt", ">=", thirtyDaysAgo),
        orderBy("createdAt", "desc")
      );
      const snapshot = await getDocs(moodQuery);
      const history = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
        createdAt: doc.data().createdAt?.toDate(),
      }));
      setMoodHistory(history);

      // Prepare chart data
      const last14Days = [];
      for (let i = 13; i >= 0; i--) {
        const date = subDays(new Date(), i);
        const dayStart = startOfDay(date);
        const dayEnd = endOfDay(date);

        const dayMoods = history.filter((m) => {
          const moodDate = m.createdAt;
          return moodDate >= dayStart && moodDate <= dayEnd;
        });

        const avgValue =
          dayMoods.length > 0
            ? dayMoods.reduce((sum, m) => sum + (moodToValue[m.mood] || 3), 0) / dayMoods.length
            : null;

        last14Days.push({
          date: format(date, "MMM d"),
          value: avgValue,
          mood: dayMoods[0]?.mood || null,
        });
      }
      setChartData(last14Days);
    } catch (error) {
      console.error("Error fetching mood history:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async () => {
    if (!selectedMood || submitting) return;

    setSubmitting(true);
    try {
      await addDoc(collection(db, "moods"), {
        userId: user.uid,
        mood: selectedMood.name,
        note: note.trim(),
        createdAt: serverTimestamp(),
      });

      setSelectedMood(null);
      setNote("");
      fetchMoodHistory();
    } catch (error) {
      console.error("Error saving mood:", error);
    } finally {
      setSubmitting(false);
    }
  };

  const handlePredict = async () => {
    if (moodHistory.length < 3) {
      alert("Need at least 3 mood entries for prediction");
      return;
    }

    setPredicting(true);
    try {
      const response = await fetch("/api/mood/predict", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          moodHistory: moodHistory.slice(0, 14).map((m) => ({
            mood: m.mood,
            date: m.createdAt?.toISOString(),
            note: m.note,
          })),
        }),
      });

      if (response.ok) {
        const data = await response.json();
        setPrediction(data);
      }
    } catch (error) {
      console.error("Error predicting mood:", error);
    } finally {
      setPredicting(false);
    }
  };

  const getTrend = () => {
    if (chartData.length < 7) return "neutral";
    const recentValues = chartData.slice(-7).filter((d) => d.value !== null);
    if (recentValues.length < 3) return "neutral";

    const firstHalf = recentValues.slice(0, Math.floor(recentValues.length / 2));
    const secondHalf = recentValues.slice(Math.floor(recentValues.length / 2));

    const firstAvg = firstHalf.reduce((s, d) => s + d.value, 0) / firstHalf.length;
    const secondAvg = secondHalf.reduce((s, d) => s + d.value, 0) / secondHalf.length;

    if (secondAvg - firstAvg > 0.5) return "up";
    if (firstAvg - secondAvg > 0.5) return "down";
    return "neutral";
  };

  const trend = getTrend();

  return (
    <div className="max-w-6xl mx-auto space-y-8 pt-12 lg:pt-0">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-center justify-between"
      >
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Mood Tracker</h1>
          <p className="text-gray-600 dark:text-gray-400">Track and understand your emotional patterns</p>
        </div>
        <Button
          onClick={handlePredict}
          disabled={predicting || moodHistory.length < 3}
          className="bg-gradient-to-r from-violet-500 to-teal-500"
        >
          {predicting ? (
            <Loader2 className="w-4 h-4 mr-2 animate-spin" />
          ) : (
            <Brain className="w-4 h-4 mr-2" />
          )}
          Predict Mood
        </Button>
      </motion.div>

      {/* Log Mood Card */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
      >
        <Card className="border-0 shadow-lg">
          <CardHeader>
            <CardTitle>How are you feeling?</CardTitle>
            <CardDescription>Select your current mood and add an optional note</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="grid grid-cols-3 md:grid-cols-6 gap-3">
              {moods.map((mood, index) => (
                <motion.button
                  key={mood.name}
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: index * 0.05 }}
                  onClick={() => setSelectedMood(mood)}
                  className={`flex flex-col items-center gap-2 p-4 rounded-xl transition-all duration-200 ${
                    selectedMood?.name === mood.name
                      ? `${mood.color} text-white scale-105 shadow-lg`
                      : "bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700"
                  }`}
                >
                  <mood.icon className="w-8 h-8" />
                  <span className="text-sm font-medium">{mood.label}</span>
                </motion.button>
              ))}
            </div>

            {selectedMood && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                className="space-y-4"
              >
                <Textarea
                  placeholder="Add a note about how you're feeling (optional)..."
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  className="min-h-[100px]"
                />
                <Button
                  onClick={handleSubmit}
                  disabled={submitting}
                  className="w-full bg-gradient-to-r from-violet-500 to-teal-500"
                >
                  {submitting ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Saving...
                    </>
                  ) : (
                    "Log Mood"
                  )}
                </Button>
              </motion.div>
            )}
          </CardContent>
        </Card>
      </motion.div>

      {/* Prediction Card */}
      {prediction && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <Card className="border-0 shadow-lg bg-gradient-to-br from-violet-50 to-teal-50 dark:from-violet-900/20 dark:to-teal-900/20">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Brain className="w-5 h-5 text-violet-500" />
                AI Mood Prediction
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center gap-4">
                <div className="text-4xl">{getMoodEmoji(prediction.prediction)}</div>
                <div>
                  <p className="font-medium text-lg capitalize">
                    Tomorrow: Likely {prediction.prediction}
                  </p>
                  <p className="text-sm text-gray-500">
                    Confidence: {prediction.confidence}% • Trend: {prediction.trend}
                  </p>
                </div>
              </div>

              {prediction.insights && (
                <div className="space-y-2">
                  <p className="font-medium">Insights:</p>
                  <ul className="list-disc list-inside text-sm text-gray-600 dark:text-gray-400 space-y-1">
                    {prediction.insights.map((insight, i) => (
                      <li key={i}>{insight}</li>
                    ))}
                  </ul>
                </div>
              )}

              {prediction.suggestions && (
                <div className="space-y-2">
                  <p className="font-medium">Suggestions:</p>
                  <ul className="list-disc list-inside text-sm text-gray-600 dark:text-gray-400 space-y-1">
                    {prediction.suggestions.map((suggestion, i) => (
                      <li key={i}>{suggestion}</li>
                    ))}
                  </ul>
                </div>
              )}
            </CardContent>
          </Card>
        </motion.div>
      )}

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Mood Chart */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="lg:col-span-2"
        >
          <Card className="border-0 shadow-lg">
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>Mood Over Time</CardTitle>
                  <CardDescription>Last 14 days</CardDescription>
                </div>
                <div className="flex items-center gap-2">
                  {trend === "up" && (
                    <div className="flex items-center gap-1 text-green-500">
                      <TrendingUp className="w-4 h-4" />
                      <span className="text-sm">Improving</span>
                    </div>
                  )}
                  {trend === "down" && (
                    <div className="flex items-center gap-1 text-red-500">
                      <TrendingDown className="w-4 h-4" />
                      <span className="text-sm">Declining</span>
                    </div>
                  )}
                  {trend === "neutral" && (
                    <div className="flex items-center gap-1 text-gray-500">
                      <Minus className="w-4 h-4" />
                      <span className="text-sm">Stable</span>
                    </div>
                  )}
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="h-[300px]">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={chartData}>
                    <defs>
                      <linearGradient id="moodGradient" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.3} />
                        <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" className="opacity-30" />
                    <XAxis dataKey="date" tick={{ fontSize: 12 }} />
                    <YAxis
                      domain={[0, 5]}
                      ticks={[0, 1, 2, 3, 4, 5]}
                      tickFormatter={(v) => moods.find((m) => m.value === v)?.label || ""}
                      tick={{ fontSize: 10 }}
                    />
                    <Tooltip
                      content={({ active, payload }) => {
                        if (active && payload && payload.length) {
                          const data = payload[0].payload;
                          return (
                            <div className="bg-white dark:bg-gray-800 p-3 rounded-lg shadow-lg border">
                              <p className="font-medium">{data.date}</p>
                              {data.mood ? (
                                <p className="text-sm capitalize">
                                  {getMoodEmoji(data.mood)} {data.mood}
                                </p>
                              ) : (
                                <p className="text-sm text-gray-500">No entry</p>
                              )}
                            </div>
                          );
                        }
                        return null;
                      }}
                    />
                    <Area
                      type="monotone"
                      dataKey="value"
                      stroke="#8b5cf6"
                      strokeWidth={2}
                      fill="url(#moodGradient)"
                      connectNulls
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Recent Entries */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
        >
          <Card className="border-0 shadow-lg h-full">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Calendar className="w-5 h-5" />
                Recent Entries
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3 max-h-[300px] overflow-y-auto">
                {moodHistory.slice(0, 10).map((entry, index) => (
                  <motion.div
                    key={entry.id}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.05 }}
                    className="flex items-start gap-3 p-3 rounded-lg bg-gray-50 dark:bg-gray-800/50"
                  >
                    <div className="text-2xl">{getMoodEmoji(entry.mood)}</div>
                    <div className="flex-1 min-w-0">
                      <p className="font-medium capitalize text-sm">{entry.mood}</p>
                      <p className="text-xs text-gray-500">
                        {entry.createdAt ? format(entry.createdAt, "MMM d, h:mm a") : "Just now"}
                      </p>
                      {entry.note && (
                        <p className="text-xs text-gray-600 dark:text-gray-400 mt-1 truncate">
                          {entry.note}
                        </p>
                      )}
                    </div>
                  </motion.div>
                ))}
                {moodHistory.length === 0 && (
                  <p className="text-center text-gray-500 py-8">No entries yet</p>
                )}
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </div>
  );
}
