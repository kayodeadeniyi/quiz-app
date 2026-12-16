import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
  Box,
  Button,
  Text,
  VStack,
  HStack,
  Container,
  Heading,
  useColorModeValue,
  SimpleGrid,
  Badge,
  Modal,
  ModalOverlay,
  ModalContent,
  ModalHeader,
  ModalBody,
  ModalCloseButton,
  AlertDialog,
  AlertDialogOverlay,
  AlertDialogContent,
  AlertDialogHeader,
  AlertDialogBody,
  AlertDialogFooter,
  useDisclosure,
  Wrap,
  WrapItem,
} from '@chakra-ui/react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import questionsData from '../config/questions-round2.json';
import { useSound } from '../utils/useSound';
import { useWindowSize } from '../utils/useWindowSize';
import QuizAppBar from '../components/QuizAppBar';
import ScoreboardPanel, { ScoreboardContestant } from '../components/ScoreboardPanel';
import Confetti from 'react-confetti';

const MotionBox = motion(Box);
const MotionButton = motion(Button);

const ROUND2_STORAGE_KEY = 'quiz-app:round2-answered';
const SCOREBOARD_STORAGE_KEY = 'quiz-app:round2-contestants';
const OPTION_KEYS = ['a', 'b', 'c', 'd', 'e'];
const QUESTION_TIMER_SECONDS = 20;

const DEFAULT_CONTESTANTS: ScoreboardContestant[] = [
  { id: 'contestant-1', name: 'Contestant 1', score: 0 },
  { id: 'contestant-2', name: 'Contestant 2', score: 0 },
];

function loadAnsweredQuestions(): Set<number> {
  try {
    const raw = window.localStorage.getItem(ROUND2_STORAGE_KEY);
    if (!raw) return new Set();
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      return new Set(
        parsed.filter(
          (n): n is number => Number.isInteger(n) && n >= 0 && n < questionsData.length
        )
      );
    }
  } catch {
    // Ignore storage read errors.
  }
  return new Set();
}

function loadScoreboard(): { contestants: ScoreboardContestant[]; pointStep: number } {
  try {
    const raw = window.localStorage.getItem(SCOREBOARD_STORAGE_KEY);
    if (!raw) return { contestants: DEFAULT_CONTESTANTS, pointStep: 1 };
    const parsed = JSON.parse(raw);
    const validContestants =
      Array.isArray(parsed?.contestants) && parsed.contestants.length > 0
        ? parsed.contestants.filter(
            (c: unknown): c is ScoreboardContestant =>
              Boolean(c) &&
              typeof (c as ScoreboardContestant).id === 'string' &&
              typeof (c as ScoreboardContestant).name === 'string' &&
              typeof (c as ScoreboardContestant).score === 'number'
          )
        : DEFAULT_CONTESTANTS;
    const validStep = [1, 2, 5, 10].includes(parsed?.pointStep) ? parsed.pointStep : 1;
    return {
      contestants: validContestants.length > 0 ? validContestants : DEFAULT_CONTESTANTS,
      pointStep: validStep,
    };
  } catch {
    return { contestants: DEFAULT_CONTESTANTS, pointStep: 1 };
  }
}

export default function Round2Screen({ onLogout }: { onLogout: () => void }) {
  const [selectedQuestion, setSelectedQuestion] = useState<number | null>(null);
  const [showAnswer, setShowAnswer] = useState(false);
  const [answeredQuestions, setAnsweredQuestions] = useState<Set<number>>(loadAnsweredQuestions);
  const [lockedAnswer, setLockedAnswer] = useState<string | null>(null);
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);
  const [timerRunning, setTimerRunning] = useState(false);
  const [timeLeft, setTimeLeft] = useState(QUESTION_TIMER_SECONDS);
  const [confetti, setConfetti] = useState(false);
  const [confettiRecycle, setConfettiRecycle] = useState(true);

  const initialScoreboard = useRef(loadScoreboard());
  const [contestants, setContestants] = useState<ScoreboardContestant[]>(
    initialScoreboard.current.contestants
  );
  const [pointStep, setPointStep] = useState<number>(initialScoreboard.current.pointStep);
  const [isScoreboardOpen, setIsScoreboardOpen] = useState(false);
  const [awardedContestantId, setAwardedContestantId] = useState<string | null>(null);

  const navigate = useNavigate();
  const playSound = useSound();
  const windowSize = useWindowSize();
  const { isOpen, onOpen, onClose } = useDisclosure();
  const {
    isOpen: isResetOpen,
    onOpen: onResetOpen,
    onClose: onResetClose,
  } = useDisclosure();
  const cancelResetRef = useRef<HTMLButtonElement>(null);

  const bgGradient = useColorModeValue(
    'linear(to-br, blue.50, purple.50)',
    'linear(to-br, gray.900, blue.900)'
  );
  const cardBg = useColorModeValue('white', 'gray.800');
  const textColor = useColorModeValue('gray.800', 'white');
  const questionPromptBg = useColorModeValue('blue.50', 'blue.900');
  const questionPromptColor = useColorModeValue('blue.800', 'blue.100');
  const defaultOptionBg = useColorModeValue('gray.50', 'gray.700');
  const defaultOptionBorder = useColorModeValue('gray.200', 'gray.600');
  const selectedOptionBg = useColorModeValue('purple.50', 'purple.900');
  const lockedOptionBg = useColorModeValue('red.50', 'red.900');
  const correctOptionBg = useColorModeValue('green.100', 'green.900');
  const awardBoxBg = useColorModeValue('purple.50', 'gray.700');

  const currentQuestion = selectedQuestion !== null ? questionsData[selectedQuestion] : null;
  const currentBook = currentQuestion
    ? currentQuestion.book || (currentQuestion.id % 2 === 1 ? 'Judges' : 'Galatians')
    : '';
  const isCurrentAlreadyAnswered =
    selectedQuestion !== null && answeredQuestions.has(selectedQuestion);

  useEffect(() => {
    try {
      window.localStorage.setItem(
        ROUND2_STORAGE_KEY,
        JSON.stringify([...answeredQuestions].sort((a, b) => a - b))
      );
    } catch {
      // Ignore storage write errors.
    }
  }, [answeredQuestions]);

  useEffect(() => {
    try {
      window.localStorage.setItem(
        SCOREBOARD_STORAGE_KEY,
        JSON.stringify({ contestants, pointStep })
      );
    } catch {
      // Ignore storage write errors.
    }
  }, [contestants, pointStep]);

  useEffect(() => {
    if (!confetti) return;
    setConfettiRecycle(true);
    let innerTimer: ReturnType<typeof setTimeout> | undefined;
    const t = setTimeout(() => {
      setConfettiRecycle(false);
      innerTimer = setTimeout(() => setConfetti(false), 2000);
    }, 3500);
    return () => {
      clearTimeout(t);
      if (innerTimer) clearTimeout(innerTimer);
    };
  }, [confetti]);

  useEffect(() => {
    if (!isOpen || !timerRunning || showAnswer) return;
    if (timeLeft <= 0) {
      setTimerRunning(false);
      playSound('incorrect.mp3');
      return;
    }
    const timer = setTimeout(() => setTimeLeft((t) => t - 1), 1000);
    return () => clearTimeout(timer);
  }, [isOpen, timerRunning, showAnswer, timeLeft, playSound]);

  const handleAdjustScore = useCallback((contestantId: string, delta: number) => {
    setContestants((prev) =>
      prev.map((c) => (c.id === contestantId ? { ...c, score: Math.max(0, c.score + delta) } : c))
    );
  }, []);

  const handleRenameContestant = useCallback((contestantId: string, name: string) => {
    setContestants((prev) => prev.map((c) => (c.id === contestantId ? { ...c, name } : c)));
  }, []);

  const handleAddContestant = useCallback((name: string) => {
    setContestants((prev) => {
      if (prev.length >= 12) return prev;
      return [...prev, { id: `contestant-${Date.now()}`, name, score: 0 }];
    });
  }, []);

  const handleRemoveContestant = useCallback((contestantId: string) => {
    setContestants((prev) => (prev.length > 1 ? prev.filter((c) => c.id !== contestantId) : prev));
  }, []);

  const handleResetScores = useCallback(() => {
    setContestants((prev) => prev.map((c) => ({ ...c, score: 0 })));
  }, []);

  const handleAwardContestant = (contestantId: string) => {
    if (awardedContestantId === contestantId) return;
    if (awardedContestantId) {
      handleAdjustScore(awardedContestantId, -pointStep);
    }
    handleAdjustScore(contestantId, pointStep);
    setAwardedContestantId(contestantId);
  };

  const handleUndoAward = () => {
    if (!awardedContestantId) return;
    handleAdjustScore(awardedContestantId, -pointStep);
    setAwardedContestantId(null);
  };

  const handleQuestionSelect = (index: number) => {
    playSound('select.mp3');
    const wasAnswered = answeredQuestions.has(index);
    setSelectedQuestion(index);
    setShowAnswer(wasAnswered);
    setLockedAnswer(null);
    setSelectedAnswer(null);
    setTimerRunning(false);
    setTimeLeft(QUESTION_TIMER_SECONDS);
    setAwardedContestantId(null);
    setConfetti(false);
    onOpen();
  };

  const handleSelectAnswer = useCallback(
    (key: string) => {
      if (!showAnswer) {
        setSelectedAnswer(key);
      }
    },
    [showAnswer]
  );

  const handleRevealAnswer = useCallback(() => {
    setShowAnswer(true);
    setTimerRunning(false);
    setLockedAnswer(selectedAnswer);
    if (selectedQuestion !== null) {
      setAnsweredQuestions((prev) => new Set([...prev, selectedQuestion]));
    }

    if (selectedAnswer && currentQuestion && selectedAnswer === currentQuestion.answer) {
      playSound('correct.mp3');
      setConfetti(true);
    } else if (selectedAnswer) {
      playSound('incorrect.mp3');
    } else {
      playSound('reveal.mp3');
    }
  }, [selectedAnswer, selectedQuestion, currentQuestion, playSound]);

  const handleCloseModal = useCallback(() => {
    onClose();
    setSelectedQuestion(null);
    setShowAnswer(false);
    setLockedAnswer(null);
    setSelectedAnswer(null);
    setTimerRunning(false);
    setTimeLeft(QUESTION_TIMER_SECONDS);
    setAwardedContestantId(null);
    setConfetti(false);
  }, [onClose]);

  const handleUnmarkQuestion = () => {
    if (selectedQuestion === null) return;
    setAnsweredQuestions((prev) => {
      const next = new Set(prev);
      next.delete(selectedQuestion);
      return next;
    });
    setShowAnswer(false);
    setLockedAnswer(null);
    setSelectedAnswer(null);
    setAwardedContestantId(null);
    setConfetti(false);
  };

  const handleConfirmResetBoard = () => {
    setAnsweredQuestions(new Set());
    try {
      window.localStorage.removeItem(ROUND2_STORAGE_KEY);
    } catch {
      // Ignore storage errors.
    }
    onResetClose();
  };

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'SELECT' || tag === 'TEXTAREA') return;
      const key = e.key.toLowerCase();
      if (!showAnswer) {
        if (OPTION_KEYS.includes(key)) {
          e.preventDefault();
          handleSelectAnswer(key);
        } else if (key >= '1' && key <= '5') {
          e.preventDefault();
          handleSelectAnswer(OPTION_KEYS[Number(key) - 1]);
        } else if (e.key === 'Enter' && selectedAnswer !== null) {
          e.preventDefault();
          handleRevealAnswer();
        }
      } else if (e.key === 'Enter') {
        e.preventDefault();
        handleCloseModal();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [
    isOpen,
    showAnswer,
    selectedAnswer,
    handleSelectAnswer,
    handleRevealAnswer,
    handleCloseModal,
  ]);

  const awardedContestant = awardedContestantId
    ? contestants.find((c) => c.id === awardedContestantId)
    : null;

  return (
    <Box minH="100vh" bgGradient={bgGradient} py={20} px={4} position="relative">
      <QuizAppBar
        showHome={true}
        showLogout={true}
        onHome={() => navigate('/')}
        onLogout={onLogout}
        title="Round 2 — Question Board"
      />
      <Container maxW="container.xl" pt={14}>
        <MotionBox
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          bg={cardBg}
          borderRadius="2xl"
          p={{ base: 6, md: 10 }}
          boxShadow="2xl"
        >
          <VStack spacing={6}>
            <Box textAlign="center">
              <Heading
                size={{ base: 'xl', md: '2xl' }}
                bgGradient="linear(to-r, blue.500, purple.500)"
                bgClip="text"
                fontWeight="extrabold"
                mb={3}
              >
                Round 2 — Question Board
              </Heading>
              <HStack justify="center" spacing={3} flexWrap="wrap">
                <Text fontSize={{ base: 'md', md: 'lg' }} color={textColor} opacity={0.8}>
                  Select a question number to begin (click ✓ to review or unmark)
                </Text>
                <Badge colorScheme="green" fontSize="sm" px={3} py={1} borderRadius="full">
                  {answeredQuestions.size} / {questionsData.length} answered
                </Badge>
              </HStack>
            </Box>

            <ScoreboardPanel
              contestants={contestants}
              pointStep={pointStep}
              isOpen={isScoreboardOpen}
              onToggleOpen={() => setIsScoreboardOpen((prev) => !prev)}
              onPointStepChange={setPointStep}
              onAdjustScore={handleAdjustScore}
              onRenameContestant={handleRenameContestant}
              onAddContestant={handleAddContestant}
              onRemoveContestant={handleRemoveContestant}
              onResetScores={handleResetScores}
            />

            <SimpleGrid columns={[3, 5, 6, 8, 10]} spacing={3} w="full">
              {questionsData.map((q, index) => {
                const isAnswered = answeredQuestions.has(index);
                return (
                  <MotionButton
                    key={q.id}
                    size="lg"
                    h={{ base: '14', md: '16' }}
                    fontSize={{ base: 'lg', md: 'xl' }}
                    fontWeight="bold"
                    colorScheme={isAnswered ? 'green' : 'blue'}
                    variant={isAnswered ? 'solid' : 'outline'}
                    opacity={isAnswered ? 0.65 : 1}
                    onClick={() => handleQuestionSelect(index)}
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    title={
                      isAnswered
                        ? `Question ${index + 1} (answered — click to review)`
                        : `Question ${index + 1}`
                    }
                  >
                    {isAnswered ? '✓' : index + 1}
                  </MotionButton>
                );
              })}
            </SimpleGrid>

            <HStack spacing={4} pt={4} flexWrap="wrap" justify="center">
              {answeredQuestions.size > 0 && (
                <MotionButton
                  size="lg"
                  colorScheme="orange"
                  variant="outline"
                  onClick={onResetOpen}
                  whileHover={{ scale: 1.04 }}
                  whileTap={{ scale: 0.96 }}
                >
                  Reset Board
                </MotionButton>
              )}
              <MotionButton
                size="lg"
                colorScheme="gray"
                onClick={() => navigate('/')}
                whileHover={{ scale: 1.04 }}
                whileTap={{ scale: 0.96 }}
              >
                Back to Home
              </MotionButton>
            </HStack>
          </VStack>
        </MotionBox>
      </Container>

      <Modal isOpen={isOpen} onClose={handleCloseModal} size="5xl" isCentered scrollBehavior="inside">
        <ModalOverlay />
        <ModalContent borderRadius="2xl" p={0} maxW="5xl" mx={4}>
          <ModalHeader
            p={0}
            bgGradient="linear(to-r, blue.500, purple.500)"
            borderTopRadius="2xl"
          >
            <HStack
              px={{ base: 6, md: 10 }}
              py={6}
              justify="space-between"
              pr={14}
              flexWrap="wrap"
              gap={2}
            >
              <Heading size={{ base: 'lg', md: 'xl' }} color="white" fontWeight="extrabold">
                Question {selectedQuestion !== null ? selectedQuestion + 1 : ''}
              </Heading>
              <HStack spacing={2.5} flexWrap="wrap">
                {!showAnswer && (
                  <Button
                    size="sm"
                    colorScheme={timerRunning ? (timeLeft <= 5 ? 'red' : 'orange') : 'whiteAlpha'}
                    color="white"
                    onClick={() => {
                      if (timeLeft === 0) {
                        setTimeLeft(QUESTION_TIMER_SECONDS);
                        setTimerRunning(true);
                      } else {
                        setTimerRunning((prev) => !prev);
                      }
                    }}
                  >
                    {timerRunning
                      ? `Pause (${timeLeft}s)`
                      : timeLeft < QUESTION_TIMER_SECONDS
                      ? timeLeft === 0
                        ? 'Time Up — Restart'
                        : `Resume (${timeLeft}s)`
                      : `Timer (${QUESTION_TIMER_SECONDS}s)`}
                  </Button>
                )}
                {showAnswer && currentQuestion?.reference && (
                  <Badge
                    colorScheme="yellow"
                    variant="solid"
                    fontSize="md"
                    px={3}
                    py={1}
                    borderRadius="full"
                  >
                    {currentQuestion.reference}
                  </Badge>
                )}
                {currentBook && (
                  <Badge
                    colorScheme={currentBook === 'Judges' ? 'teal' : 'pink'}
                    variant="solid"
                    fontSize="md"
                    px={3}
                    py={1}
                    borderRadius="full"
                  >
                    {currentBook}
                  </Badge>
                )}
              </HStack>
            </HStack>
          </ModalHeader>
          <ModalCloseButton size="lg" color="white" top={5} right={4} />
          <ModalBody pb={10} px={{ base: 6, md: 12 }} pt={8}>
            {confetti && (
              <Confetti
                width={windowSize.width}
                height={windowSize.height}
                numberOfPieces={250}
                recycle={confettiRecycle}
              />
            )}
            {currentQuestion && (
              <motion.div
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.35 }}
              >
                <VStack spacing={6} align="stretch">
                  <Box bg={questionPromptBg} borderRadius="xl" px={{ base: 5, md: 8 }} py={6}>
                    <Text
                      fontSize={{ base: 'xl', md: '2xl' }}
                      fontWeight="bold"
                      color={questionPromptColor}
                      textAlign="center"
                    >
                      {currentQuestion.question}
                    </Text>
                  </Box>

                  <SimpleGrid columns={1} spacing={3.5}>
                    {Object.entries(currentQuestion.options).map(([key, value]) => {
                      const isSelected = selectedAnswer === key && !showAnswer;
                      const isCorrect = showAnswer && key === currentQuestion.answer;
                      const isIncorrect =
                        showAnswer &&
                        lockedAnswer === key &&
                        lockedAnswer !== currentQuestion.answer;

                      const rowBg = isCorrect
                        ? correctOptionBg
                        : isIncorrect
                        ? lockedOptionBg
                        : isSelected
                        ? selectedOptionBg
                        : defaultOptionBg;

                      const rowBorder = isCorrect
                        ? 'green.500'
                        : isIncorrect
                        ? 'red.400'
                        : isSelected
                        ? 'purple.400'
                        : defaultOptionBorder;

                      return (
                        <HStack
                          key={key}
                          p={{ base: 3.5, md: 4.5 }}
                          bg={rowBg}
                          borderRadius="lg"
                          borderWidth="2px"
                          borderColor={rowBorder}
                          boxShadow={isCorrect ? 'md' : undefined}
                          transition="all 0.2s"
                          cursor={!showAnswer ? 'pointer' : 'default'}
                          onClick={() => handleSelectAnswer(key)}
                          spacing={4}
                        >
                          <Badge
                            colorScheme={
                              isCorrect
                                ? 'green'
                                : isIncorrect
                                ? 'red'
                                : isSelected
                                ? 'purple'
                                : 'blue'
                            }
                            fontSize="lg"
                            px={3.5}
                            py={1.5}
                            borderRadius="md"
                          >
                            {key.toUpperCase()}
                          </Badge>
                          <Text
                            fontSize={{ base: 'md', md: 'xl' }}
                            color={textColor}
                            fontWeight="medium"
                            flex="1"
                          >
                            {value}
                          </Text>
                          {isCorrect && (
                            <Badge colorScheme="green" fontSize="sm" px={3} py={1}>
                              Correct
                            </Badge>
                          )}
                          {isIncorrect && (
                            <Badge colorScheme="red" fontSize="sm" px={3} py={1}>
                              Incorrect
                            </Badge>
                          )}
                          {isSelected && !showAnswer && (
                            <Badge colorScheme="purple" fontSize="sm" px={3} py={1}>
                              Selected
                            </Badge>
                          )}
                        </HStack>
                      );
                    })}
                  </SimpleGrid>

                  {showAnswer && contestants.length > 0 && (
                    <Box bg={awardBoxBg} borderRadius="xl" px={4} py={3}>
                      <VStack spacing={2}>
                        <Text fontSize="sm" fontWeight="semibold" color={textColor}>
                          {awardedContestant
                            ? `Awarded +${pointStep} pt${pointStep === 1 ? '' : 's'} to ${awardedContestant.name}`
                            : `Award +${pointStep} pt${pointStep === 1 ? '' : 's'} to:`}
                        </Text>
                        <Wrap justify="center" spacing={2}>
                          {contestants.map((contestant) => {
                            const isAwarded = awardedContestantId === contestant.id;
                            return (
                              <WrapItem key={contestant.id}>
                                <Button
                                  size="sm"
                                  colorScheme={isAwarded ? 'green' : 'purple'}
                                  variant={isAwarded ? 'solid' : 'outline'}
                                  onClick={() => handleAwardContestant(contestant.id)}
                                >
                                  {contestant.name} ({contestant.score})
                                </Button>
                              </WrapItem>
                            );
                          })}
                          {awardedContestantId && (
                            <WrapItem>
                              <Button size="sm" variant="ghost" colorScheme="red" onClick={handleUndoAward}>
                                Undo
                              </Button>
                            </WrapItem>
                          )}
                        </Wrap>
                      </VStack>
                    </Box>
                  )}

                  <HStack justify="center" pt={1} spacing={4} flexWrap="wrap">
                    {!showAnswer ? (
                      <MotionButton
                        size="lg"
                        colorScheme="purple"
                        fontSize="xl"
                        px={10}
                        py={6}
                        onClick={handleRevealAnswer}
                        whileHover={{ scale: 1.04 }}
                        whileTap={{ scale: 0.96 }}
                        isDisabled={selectedAnswer === null}
                      >
                        Reveal Answer
                      </MotionButton>
                    ) : (
                      <>
                        {isCurrentAlreadyAnswered && (
                          <MotionButton
                            size="lg"
                            colorScheme="orange"
                            variant="outline"
                            fontSize="lg"
                            px={6}
                            py={6}
                            onClick={handleUnmarkQuestion}
                            whileHover={{ scale: 1.04 }}
                            whileTap={{ scale: 0.96 }}
                          >
                            Unmark as Unanswered
                          </MotionButton>
                        )}
                        <MotionButton
                          size="lg"
                          colorScheme="blue"
                          fontSize="xl"
                          px={10}
                          py={6}
                          onClick={handleCloseModal}
                          whileHover={{ scale: 1.04 }}
                          whileTap={{ scale: 0.96 }}
                        >
                          Back to Board
                        </MotionButton>
                      </>
                    )}
                  </HStack>

                  <Text fontSize="xs" color={textColor} opacity={0.65} textAlign="center">
                    Shortcuts: A–E (or 1–5) to select • Enter to{' '}
                    {showAnswer ? 'return to board' : 'reveal answer'} • Esc to close
                  </Text>
                </VStack>
              </motion.div>
            )}
          </ModalBody>
        </ModalContent>
      </Modal>

      <AlertDialog
        isOpen={isResetOpen}
        leastDestructiveRef={cancelResetRef}
        onClose={onResetClose}
        isCentered
      >
        <AlertDialogOverlay>
          <AlertDialogContent borderRadius="xl">
            <AlertDialogHeader fontSize="lg" fontWeight="bold">
              Reset Round 2 Board?
            </AlertDialogHeader>
            <AlertDialogBody>
              This will clear all {answeredQuestions.size} answered question
              {answeredQuestions.size === 1 ? '' : 's'} on the board. This action cannot be undone.
            </AlertDialogBody>
            <AlertDialogFooter>
              <Button ref={cancelResetRef} onClick={onResetClose}>
                Cancel
              </Button>
              <Button colorScheme="red" onClick={handleConfirmResetBoard} ml={3}>
                Reset Board
              </Button>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialogOverlay>
      </AlertDialog>
    </Box>
  );
}
