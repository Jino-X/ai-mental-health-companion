"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  AlertCircle,
  Phone,
  MessageCircle,
  Heart,
  Wind,
  Shield,
  ExternalLink,
  Sparkles,
  CheckCircle,
} from "lucide-react";
import Link from "next/link";

const crisisResources = [
  {
    name: "National Suicide Prevention Lifeline",
    number: "988",
    description: "24/7 free and confidential support",
    country: "USA",
  },
  {
    name: "Crisis Text Line",
    number: "Text HOME to 741741",
    description: "Free 24/7 text support",
    country: "USA",
  },
  {
    name: "SAMHSA National Helpline",
    number: "1-800-662-4357",
    description: "Treatment referral service",
    country: "USA",
  },
  {
    name: "International Association for Suicide Prevention",
    number: "https://www.iasp.info/resources/Crisis_Centres/",
    description: "Find crisis centers worldwide",
    country: "International",
  },
];

const groundingSteps = [
  "Take a slow, deep breath in through your nose for 4 counts",
  "Hold your breath gently for 4 counts",
  "Exhale slowly through your mouth for 4 counts",
  "Look around and name 5 things you can see",
  "Name 4 things you can touch or feel",
  "Name 3 things you can hear",
  "Name 2 things you can smell",
  "Name 1 thing you can taste",
  "Repeat the breathing exercise once more",
  "You are safe. This moment will pass.",
];

const copingStrategies = [
  {
    title: "Ice Cube Technique",
    description: "Hold an ice cube in your hand. Focus on the cold sensation to ground yourself.",
    icon: "❄️",
  },
  {
    title: "5-4-3-2-1 Grounding",
    description: "Name 5 things you see, 4 you feel, 3 you hear, 2 you smell, 1 you taste.",
    icon: "🌟",
  },
  {
    title: "Safe Place Visualization",
    description: "Close your eyes and imagine a place where you feel completely safe and calm.",
    icon: "🏠",
  },
  {
    title: "Progressive Muscle Relaxation",
    description: "Tense and release each muscle group, starting from your toes to your head.",
    icon: "💪",
  },
  {
    title: "Cold Water",
    description: "Splash cold water on your face or hold a cold cloth to help reset your nervous system.",
    icon: "💧",
  },
  {
    title: "Box Breathing",
    description: "Breathe in for 4 counts, hold for 4, out for 4, hold for 4. Repeat.",
    icon: "🫁",
  },
];

export default function SOSPage() {
  const [showGrounding, setShowGrounding] = useState(false);
  const [currentStep, setCurrentStep] = useState(0);
  const [completedSteps, setCompletedSteps] = useState([]);

  const handleNextStep = () => {
    setCompletedSteps([...completedSteps, currentStep]);
    if (currentStep < groundingSteps.length - 1) {
      setCurrentStep(currentStep + 1);
    }
  };

  const resetGrounding = () => {
    setCurrentStep(0);
    setCompletedSteps([]);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8 pt-12 lg:pt-0">
      {/* Emergency Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center"
      >
        <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-red-100 dark:bg-red-900/30 mb-4">
          <AlertCircle className="w-8 h-8 text-red-600 dark:text-red-400" />
        </div>
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white">SOS Emotional Support</h1>
        <p className="text-gray-600 dark:text-gray-400 mt-2">
          You're not alone. Help is available right now.
        </p>
      </motion.div>

      {/* Emergency Actions */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="grid grid-cols-1 md:grid-cols-2 gap-4"
      >
        <Card className="border-2 border-red-200 dark:border-red-800 bg-red-50 dark:bg-red-900/20">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-red-700 dark:text-red-400">
              <Phone className="w-5 h-5" />
              In Crisis? Call Now
            </CardTitle>
          </CardHeader>
          <CardContent>
            <a href="tel:988">
              <Button className="w-full bg-red-600 hover:bg-red-700 text-white text-lg py-6">
                <Phone className="w-5 h-5 mr-2" />
                Call 988 (Suicide & Crisis Lifeline)
              </Button>
            </a>
            <p className="text-sm text-red-600 dark:text-red-400 mt-2 text-center">
              Free, confidential, 24/7 support
            </p>
          </CardContent>
        </Card>

        <Card className="border-2 border-violet-200 dark:border-violet-800 bg-violet-50 dark:bg-violet-900/20">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-violet-700 dark:text-violet-400">
              <Wind className="w-5 h-5" />
              Need to Calm Down?
            </CardTitle>
          </CardHeader>
          <CardContent>
            <Button
              onClick={() => setShowGrounding(true)}
              className="w-full bg-violet-600 hover:bg-violet-700 text-white text-lg py-6"
            >
              <Sparkles className="w-5 h-5 mr-2" />
              Start Grounding Exercise
            </Button>
            <p className="text-sm text-violet-600 dark:text-violet-400 mt-2 text-center">
              Guided steps to help you feel grounded
            </p>
          </CardContent>
        </Card>
      </motion.div>

      {/* Quick Coping Strategies */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
      >
        <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">
          Quick Coping Strategies
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {copingStrategies.map((strategy, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 + index * 0.05 }}
            >
              <Card className="border-0 shadow-md h-full hover:shadow-lg transition-shadow">
                <CardContent className="pt-6">
                  <div className="text-3xl mb-3">{strategy.icon}</div>
                  <h3 className="font-semibold text-gray-900 dark:text-white mb-2">
                    {strategy.title}
                  </h3>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    {strategy.description}
                  </p>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>
      </motion.div>

      {/* Crisis Resources */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
      >
        <Card className="border-0 shadow-lg">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Shield className="w-5 h-5 text-teal-500" />
              Crisis Resources
            </CardTitle>
            <CardDescription>
              Professional help is available 24/7. You don't have to face this alone.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {crisisResources.map((resource, index) => (
                <div
                  key={index}
                  className="flex items-center justify-between p-4 rounded-lg bg-gray-50 dark:bg-gray-800/50"
                >
                  <div>
                    <h3 className="font-medium text-gray-900 dark:text-white">
                      {resource.name}
                    </h3>
                    <p className="text-sm text-gray-500">{resource.description}</p>
                    <span className="text-xs text-gray-400">{resource.country}</span>
                  </div>
                  {resource.number.startsWith("http") ? (
                    <a href={resource.number} target="_blank" rel="noopener noreferrer">
                      <Button variant="outline" size="sm">
                        <ExternalLink className="w-4 h-4 mr-2" />
                        Visit
                      </Button>
                    </a>
                  ) : resource.number.startsWith("Text") ? (
                    <Button variant="outline" size="sm">
                      <MessageCircle className="w-4 h-4 mr-2" />
                      {resource.number}
                    </Button>
                  ) : (
                    <a href={`tel:${resource.number}`}>
                      <Button variant="outline" size="sm">
                        <Phone className="w-4 h-4 mr-2" />
                        {resource.number}
                      </Button>
                    </a>
                  )}
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* Talk to AI */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
      >
        <Card className="border-0 shadow-lg bg-gradient-to-br from-violet-50 to-teal-50 dark:from-violet-900/20 dark:to-teal-900/20">
          <CardContent className="pt-6">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-full bg-gradient-to-r from-violet-500 to-teal-500 flex items-center justify-center flex-shrink-0">
                <Heart className="w-6 h-6 text-white" />
              </div>
              <div className="flex-1">
                <h3 className="font-semibold text-gray-900 dark:text-white">
                  Need someone to talk to?
                </h3>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  Our AI companion is here to listen and support you, anytime.
                </p>
              </div>
              <Link href="/dashboard/chat">
                <Button className="bg-gradient-to-r from-violet-500 to-teal-500">
                  <MessageCircle className="w-4 h-4 mr-2" />
                  Chat Now
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* Grounding Exercise Dialog */}
      <Dialog open={showGrounding} onOpenChange={setShowGrounding}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Wind className="w-5 h-5 text-violet-500" />
              Grounding Exercise
            </DialogTitle>
            <DialogDescription>
              Follow these steps to help calm your mind and body
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-6 py-4">
            {/* Progress */}
            <div className="flex gap-1">
              {groundingSteps.map((_, index) => (
                <div
                  key={index}
                  className={`h-1 flex-1 rounded-full transition-colors ${
                    completedSteps.includes(index)
                      ? "bg-green-500"
                      : index === currentStep
                      ? "bg-violet-500"
                      : "bg-gray-200 dark:bg-gray-700"
                  }`}
                />
              ))}
            </div>

            {/* Current Step */}
            <motion.div
              key={currentStep}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              className="text-center py-8"
            >
              <div className="text-6xl mb-4">
                {currentStep < 3 ? "🫁" : currentStep < 9 ? "👁️" : "💚"}
              </div>
              <p className="text-lg font-medium text-gray-900 dark:text-white">
                {groundingSteps[currentStep]}
              </p>
              <p className="text-sm text-gray-500 mt-2">
                Step {currentStep + 1} of {groundingSteps.length}
              </p>
            </motion.div>

            {/* Actions */}
            <div className="flex gap-3">
              {currentStep === groundingSteps.length - 1 && completedSteps.length === groundingSteps.length - 1 ? (
                <Button
                  onClick={() => {
                    resetGrounding();
                    setShowGrounding(false);
                  }}
                  className="flex-1 bg-green-500 hover:bg-green-600"
                >
                  <CheckCircle className="w-4 h-4 mr-2" />
                  Complete
                </Button>
              ) : (
                <Button
                  onClick={handleNextStep}
                  className="flex-1 bg-gradient-to-r from-violet-500 to-teal-500"
                >
                  {currentStep === 0 ? "Begin" : "Next Step"}
                </Button>
              )}
            </div>

            {completedSteps.length > 0 && (
              <Button variant="ghost" size="sm" onClick={resetGrounding} className="w-full">
                Start Over
              </Button>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
