"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Wind,
  Brain,
  Heart,
  Sparkles,
  Play,
  Pause,
  RotateCcw,
  CheckCircle,
  Loader2,
  Timer,
  Dumbbell,
} from "lucide-react";

const exerciseCategories = [
  { id: "breathing", name: "Breathing", icon: Wind },
  { id: "meditation", name: "Meditation", icon: Brain },
  { id: "grounding", name: "Grounding", icon: Heart },
  { id: "relaxation", name: "Relaxation", icon: Sparkles },
];

const exercises = {
  breathing: [
    {
      id: "box-breathing",
      name: "Box Breathing",
      duration: 4,
      description: "A calming technique used by Navy SEALs to reduce stress",
      steps: [
        { action: "Inhale", duration: 4 },
        { action: "Hold", duration: 4 },
        { action: "Exhale", duration: 4 },
        { action: "Hold", duration: 4 },
      ],
      benefits: ["Reduces stress", "Improves focus", "Calms the nervous system"],
    },
    {
      id: "4-7-8",
      name: "4-7-8 Breathing",
      duration: 5,
      description: "A natural tranquilizer for the nervous system",
      steps: [
        { action: "Inhale", duration: 4 },
        { action: "Hold", duration: 7 },
        { action: "Exhale", duration: 8 },
      ],
      benefits: ["Promotes sleep", "Reduces anxiety", "Manages cravings"],
    },
    {
      id: "deep-breathing",
      name: "Deep Belly Breathing",
      duration: 3,
      description: "Simple diaphragmatic breathing for relaxation",
      steps: [
        { action: "Inhale deeply", duration: 5 },
        { action: "Exhale slowly", duration: 5 },
      ],
      benefits: ["Lowers heart rate", "Reduces blood pressure", "Promotes relaxation"],
    },
  ],
  meditation: [
    {
      id: "body-scan",
      name: "Body Scan",
      duration: 10,
      description: "Progressive relaxation through body awareness",
      instructions: [
        "Find a comfortable position and close your eyes",
        "Take three deep breaths to center yourself",
        "Focus attention on your feet, noticing any sensations",
        "Slowly move attention up through your legs",
        "Continue through your torso, arms, and head",
        "Notice any tension and consciously release it",
        "Take a final deep breath and open your eyes",
      ],
      benefits: ["Reduces tension", "Improves body awareness", "Promotes relaxation"],
    },
    {
      id: "loving-kindness",
      name: "Loving-Kindness",
      duration: 8,
      description: "Cultivate compassion for yourself and others",
      instructions: [
        "Sit comfortably and close your eyes",
        "Think of someone you love unconditionally",
        "Silently repeat: 'May you be happy, may you be healthy'",
        "Now direct these wishes to yourself",
        "Extend to a neutral person, then someone difficult",
        "Finally, extend to all beings everywhere",
      ],
      benefits: ["Increases empathy", "Reduces self-criticism", "Improves relationships"],
    },
  ],
  grounding: [
    {
      id: "5-4-3-2-1",
      name: "5-4-3-2-1 Technique",
      duration: 5,
      description: "Use your senses to ground yourself in the present",
      instructions: [
        "Name 5 things you can SEE around you",
        "Name 4 things you can TOUCH or feel",
        "Name 3 things you can HEAR",
        "Name 2 things you can SMELL",
        "Name 1 thing you can TASTE",
      ],
      benefits: ["Reduces anxiety", "Stops spiraling thoughts", "Brings you to present"],
    },
    {
      id: "grounding-objects",
      name: "Grounding Objects",
      duration: 3,
      description: "Use physical objects to anchor yourself",
      instructions: [
        "Hold a small object in your hand",
        "Notice its weight, texture, and temperature",
        "Describe it in detail to yourself",
        "Focus entirely on the object for 2 minutes",
      ],
      benefits: ["Quick anxiety relief", "Easy to do anywhere", "Redirects focus"],
    },
  ],
  relaxation: [
    {
      id: "progressive-muscle",
      name: "Progressive Muscle Relaxation",
      duration: 15,
      description: "Systematically tense and release muscle groups",
      instructions: [
        "Start with your feet - tense for 5 seconds, release",
        "Move to your calves - tense and release",
        "Continue with thighs, glutes, abdomen",
        "Tense and release your hands, arms, shoulders",
        "Finally, scrunch your face, then release",
        "Notice the difference between tension and relaxation",
      ],
      benefits: ["Releases physical tension", "Improves sleep", "Reduces stress"],
    },
    {
      id: "visualization",
      name: "Safe Place Visualization",
      duration: 10,
      description: "Create a mental sanctuary for peace and calm",
      instructions: [
        "Close your eyes and take deep breaths",
        "Imagine a place where you feel completely safe",
        "Notice the colors, sounds, and smells",
        "Feel the temperature and textures",
        "Stay in this place, feeling peaceful",
        "Know you can return here anytime",
      ],
      benefits: ["Reduces anxiety", "Creates mental escape", "Promotes calm"],
    },
  ],
};

export default function ExercisesPage() {
  const [activeCategory, setActiveCategory] = useState("breathing");
  const [activeExercise, setActiveExercise] = useState(null);
  const [isRunning, setIsRunning] = useState(false);
  const [currentStep, setCurrentStep] = useState(0);
  const [stepProgress, setStepProgress] = useState(0);
  const [cycles, setCycles] = useState(0);
  const [generating, setGenerating] = useState(false);
  const [aiExercise, setAiExercise] = useState(null);

  const startExercise = (exercise) => {
    setActiveExercise(exercise);
    setCurrentStep(0);
    setStepProgress(0);
    setCycles(0);
    setIsRunning(false);
  };

  const toggleExercise = () => {
    setIsRunning(!isRunning);
  };

  const resetExercise = () => {
    setCurrentStep(0);
    setStepProgress(0);
    setCycles(0);
    setIsRunning(false);
  };

  const generateAIExercise = async (type) => {
    setGenerating(true);
    try {
      const response = await fetch("/api/exercises/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ type, mood: "anxious" }),
      });

      if (response.ok) {
        const data = await response.json();
        setAiExercise(data);
      }
    } catch (error) {
      console.error("Error generating exercise:", error);
    } finally {
      setGenerating(false);
    }
  };

  // Timer effect for breathing exercises
  useEffect(() => {
    if (!isRunning || !activeExercise?.steps) return;

    const step = activeExercise.steps[currentStep];
    const interval = setInterval(() => {
      setStepProgress((prev) => {
        if (prev >= 100) {
          const nextStep = (currentStep + 1) % activeExercise.steps.length;
          setCurrentStep(nextStep);
          if (nextStep === 0) {
            setCycles((c) => c + 1);
          }
          return 0;
        }
        return prev + (100 / (step.duration * 10));
      });
    }, 100);

    return () => clearInterval(interval);
  }, [isRunning, currentStep, activeExercise]);

  return (
    <div className="max-w-6xl mx-auto space-y-8 pt-12 lg:pt-0">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-center justify-between"
      >
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Therapy Exercises</h1>
          <p className="text-gray-600 dark:text-gray-400">
            Guided exercises for mental wellness
          </p>
        </div>
        <Button
          onClick={() => generateAIExercise(activeCategory)}
          disabled={generating}
          className="bg-gradient-to-r from-violet-500 to-teal-500"
        >
          {generating ? (
            <Loader2 className="w-4 h-4 mr-2 animate-spin" />
          ) : (
            <Sparkles className="w-4 h-4 mr-2" />
          )}
          Generate AI Exercise
        </Button>
      </motion.div>

      {/* AI Generated Exercise */}
      <AnimatePresence>
        {aiExercise && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
          >
            <Card className="border-0 shadow-lg bg-gradient-to-br from-violet-50 to-teal-50 dark:from-violet-900/20 dark:to-teal-900/20">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle className="flex items-center gap-2">
                      <Sparkles className="w-5 h-5 text-violet-500" />
                      {aiExercise.name}
                    </CardTitle>
                    <CardDescription>{aiExercise.duration} minutes</CardDescription>
                  </div>
                  <Button variant="ghost" size="sm" onClick={() => setAiExercise(null)}>
                    Dismiss
                  </Button>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  {aiExercise.steps?.map((step, index) => (
                    <div key={index} className="flex items-start gap-3">
                      <div className="w-6 h-6 rounded-full bg-violet-500 text-white flex items-center justify-center text-sm flex-shrink-0">
                        {index + 1}
                      </div>
                      <p className="text-sm text-gray-700 dark:text-gray-300">{step}</p>
                    </div>
                  ))}
                </div>
                {aiExercise.benefits && (
                  <div className="flex flex-wrap gap-2">
                    {aiExercise.benefits.map((benefit, index) => (
                      <span
                        key={index}
                        className="px-3 py-1 rounded-full bg-teal-100 dark:bg-teal-900/30 text-teal-700 dark:text-teal-300 text-xs"
                      >
                        {benefit}
                      </span>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Category Tabs */}
      <Tabs value={activeCategory} onValueChange={setActiveCategory}>
        <TabsList className="grid grid-cols-4 w-full max-w-lg">
          {exerciseCategories.map((cat) => (
            <TabsTrigger key={cat.id} value={cat.id} className="flex items-center gap-2">
              <cat.icon className="w-4 h-4" />
              <span className="hidden sm:inline">{cat.name}</span>
            </TabsTrigger>
          ))}
        </TabsList>

        {exerciseCategories.map((cat) => (
          <TabsContent key={cat.id} value={cat.id} className="mt-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {exercises[cat.id]?.map((exercise, index) => (
                <motion.div
                  key={exercise.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                >
                  <Card
                    className={`border-0 shadow-md hover:shadow-lg transition-all cursor-pointer ${activeExercise?.id === exercise.id
                        ? "ring-2 ring-violet-500"
                        : ""
                      }`}
                    onClick={() => startExercise(exercise)}
                  >
                    <CardHeader>
                      <div className="flex items-center justify-between">
                        <CardTitle className="text-lg">{exercise.name}</CardTitle>
                        <div className="flex items-center gap-1 text-gray-500">
                          <Timer className="w-4 h-4" />
                          <span className="text-sm">{exercise.duration}m</span>
                        </div>
                      </div>
                      <CardDescription>{exercise.description}</CardDescription>
                    </CardHeader>
                    <CardContent>
                      <div className="flex flex-wrap gap-2">
                        {exercise.benefits?.slice(0, 2).map((benefit, i) => (
                          <span
                            key={i}
                            className="px-2 py-1 rounded-full bg-gray-100 dark:bg-gray-800 text-xs"
                          >
                            {benefit}
                          </span>
                        ))}
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </div>
          </TabsContent>
        ))}
      </Tabs>

      {/* Active Exercise Panel */}
      <AnimatePresence>
        {activeExercise && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
          >
            <Card className="border-0 shadow-xl">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle className="text-xl">{activeExercise.name}</CardTitle>
                    <CardDescription>{activeExercise.description}</CardDescription>
                  </div>
                  <Button variant="ghost" onClick={() => setActiveExercise(null)}>
                    Close
                  </Button>
                </div>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* Breathing Exercise UI */}
                {activeExercise.steps && (
                  <div className="text-center space-y-6">
                    <motion.div
                      animate={{
                        scale: isRunning ? [1, 1.2, 1.2, 1] : 1,
                      }}
                      transition={{
                        duration: activeExercise.steps.reduce((a, s) => a + s.duration, 0),
                        repeat: isRunning ? Infinity : 0,
                      }}
                      className="w-48 h-48 mx-auto rounded-full bg-gradient-to-br from-violet-500 to-teal-500 flex items-center justify-center"
                    >
                      <div className="text-white text-center">
                        <p className="text-3xl font-bold">
                          {activeExercise.steps[currentStep]?.action}
                        </p>
                        <p className="text-lg opacity-80">
                          {activeExercise.steps[currentStep]?.duration}s
                        </p>
                      </div>
                    </motion.div>

                    <Progress value={stepProgress} className="h-2 max-w-md mx-auto" />

                    <div className="flex items-center justify-center gap-4">
                      <Button variant="outline" size="icon" onClick={resetExercise}>
                        <RotateCcw className="w-4 h-4" />
                      </Button>
                      <Button
                        size="lg"
                        onClick={toggleExercise}
                        className="bg-gradient-to-r from-violet-500 to-teal-500"
                      >
                        {isRunning ? (
                          <>
                            <Pause className="w-5 h-5 mr-2" />
                            Pause
                          </>
                        ) : (
                          <>
                            <Play className="w-5 h-5 mr-2" />
                            Start
                          </>
                        )}
                      </Button>
                    </div>

                    <p className="text-sm text-gray-500">Cycles completed: {cycles}</p>
                  </div>
                )}

                {/* Instruction-based Exercise UI */}
                {activeExercise.instructions && (
                  <div className="space-y-4">
                    {activeExercise.instructions.map((instruction, index) => (
                      <motion.div
                        key={index}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: index * 0.1 }}
                        className="flex items-start gap-4 p-4 rounded-lg bg-gray-50 dark:bg-gray-800/50"
                      >
                        <div className="w-8 h-8 rounded-full bg-violet-500 text-white flex items-center justify-center flex-shrink-0">
                          {index + 1}
                        </div>
                        <p className="text-gray-700 dark:text-gray-300 pt-1">{instruction}</p>
                      </motion.div>
                    ))}
                  </div>
                )}

                {/* Benefits */}
                <div className="pt-4 border-t">
                  <p className="text-sm font-medium mb-2">Benefits:</p>
                  <div className="flex flex-wrap gap-2">
                    {activeExercise.benefits?.map((benefit, index) => (
                      <span
                        key={index}
                        className="flex items-center gap-1 px-3 py-1 rounded-full bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300 text-sm"
                      >
                        <CheckCircle className="w-3 h-3" />
                        {benefit}
                      </span>
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
