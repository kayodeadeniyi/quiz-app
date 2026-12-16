import React, { useState, useEffect, useCallback } from 'react';
import {
  Box,
  Button,
  Text,
  VStack,
  HStack,
  Container,
  Heading,
  useColorModeValue,
  Progress,
  Badge,
  Divider,
  SimpleGrid,
  Wrap,
  WrapItem,
  Select,
} from '@chakra-ui/react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import questionsData from '../config/questions-round1.json';
import { useSound } from '../utils/useSound';
import { useWindowSize } from '../utils/useWindowSize';
import Confetti from 'react-confetti';
import QuizAppBar from '../components/QuizAppBar';

const MotionBox = motion(Box);
const MotionButton = motion(Button);

const ROUND1_STORAGE_KEY = 'quiz-app:round1-index';
const TIMER_OPTIONS = [10, 15, 20, 30];

function loadSavedIndex(): number {
  try {
    const raw = window.localStorage.getItem(ROUND1_STORAGE_KEY);
    if (!raw) return 0;
    const parsed = Number(raw);
    if (Number.isInteger(parsed) && parsed >= 0 && parsed < questionsData.length) {
      return parsed;
    }
  } catch {
    // Ignore storage read errors.
  }
  return 0;
}

export default function Round1Screen({ onLogout }: { onLogout: () => void }) {
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState<number>(loadSavedIndex);
  const [showSummary, setShowSummary] = useState(false);
  const [autoAdvance, setAutoAdvance] = useState(false);
  const [timerDuration, setTimerDuration] = useState(10);
  const [timeLeft, setTimeLeft] = useState(10);
  const [confetti, setConfetti] = useState(false);
  const [confettiRecycle, setConfettiRecycle] = useState(true);
  const navigate = useNavigate();
  const playSound = useSound();
  const windowSize = useWindowSize();

  const bgGradient = useColorModeValue(
    'linear(to-br, blue.50, purple.50)',
    'linear(to-br, gray.900, blue.900)'
  );
  const cardBg = useColorModeValue('white', 'gray.800');
  const textColor = useColorModeValue('gray.800', 'white');
  const optionBg = useColorModeValue('gray.50', 'gray.700');
  const summaryCardBg = useColorModeValue('gray.50', 'gray.700');
  const correctBg = useColorModeValue('green.100', 'green.900');
  const optionBorder = useColorModeValue('gray.200', 'gray.600');

  const currentQuestion = questionsData[currentQuestionIndex];
  const bookLabel = currentQuestion.book || (currentQuestion.id % 2 === 1 ? 'Judges' : 'Galatians');

  useEffect(() => {
    try {
      window.localStorage.setItem(ROUND1_STORAGE_KEY, String(currentQuestionIndex));
    } catch {
      // Ignore storage write errors.
    }
  }, [currentQuestionIndex]);

  const handleNextQuestion = useCallback(() => {
    playSound('next.mp3');
    if (currentQuestionIndex < questionsData.length - 1) {
      setCurrentQuestionIndex((i) => i + 1);
      setTimeLeft(timerDuration);
    } else {
      setAutoAdvance(false);
      setShowSummary(true);
      setConfetti(true);
    }
  }, [currentQuestionIndex, playSound, timerDuration]);

  const handlePreviousQuestion = useCallback(() => {
    if (currentQuestionIndex > 0) {
      playSound('next.mp3');
      setCurrentQuestionIndex((i) => i - 1);
      setTimeLeft(timerDuration);
    }
  }, [currentQuestionIndex, playSound, timerDuration]);

  const handleJumpToQuestion = (index: number) => {
    playSound('next.mp3');
    setCurrentQuestionIndex(index);
    setTimeLeft(timerDuration);
  };

  const handleDurationChange = (seconds: number) => {
    setTimerDuration(seconds);
    setTimeLeft(seconds);
  };

  const handleRestart = () => {
    setCurrentQuestionIndex(0);
    setShowSummary(false);
    setAutoAdvance(false);
    setTimeLeft(timerDuration);
    setConfetti(false);
    try {
      window.localStorage.removeItem(ROUND1_STORAGE_KEY);
    } catch {
      // Ignore storage errors.
    }
  };

  useEffect(() => {
    if (!autoAdvance || showSummary) return;
    if (timeLeft > 0) {
      const timer = setTimeout(() => setTimeLeft((t) => t - 1), 1000);
      return () => clearTimeout(timer);
    }
    handleNextQuestion();
  }, [timeLeft, autoAdvance, showSummary, handleNextQuestion]);

  useEffect(() => {
    if (showSummary) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'SELECT' || tag === 'INPUT' || tag === 'TEXTAREA') return;
      if (e.key === 'ArrowRight') {
        handleNextQuestion();
      } else if (e.key === 'ArrowLeft') {
        handlePreviousQuestion();
      } else if (e.key === ' ') {
        e.preventDefault();
        setAutoAdvance((prev) => !prev);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [showSummary, handleNextQuestion, handlePreviousQuestion]);

  useEffect(() => {
    if (!confetti) return;
    setConfettiRecycle(true);
    let innerTimer: ReturnType<typeof setTimeout> | undefined;
    const t = setTimeout(() => {
      setConfettiRecycle(false);
      innerTimer = setTimeout(() => setConfetti(false), 2000);
    }, 4000);
    return () => {
      clearTimeout(t);
      if (innerTimer) clearTimeout(innerTimer);
    };
  }, [confetti]);

  if (showSummary) {
    return (
      <Box minH="100vh" bgGradient={bgGradient} py={20} px={4} position="relative">
        <QuizAppBar
          showHome={true}
          showLogout={true}
          onHome={() => navigate('/')}
          onLogout={onLogout}
          title="Round 1 Summary"
        />
        {confetti && (
          <Confetti
            width={windowSize.width}
            height={windowSize.height}
            numberOfPieces={300}
            recycle={confettiRecycle}
          />
        )}
        <Container maxW="container.2xl" pt={12} pb={10}>
          <MotionBox
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            bg={cardBg}
            borderRadius="2xl"
            p={{ base: 6, md: 12 }}
            boxShadow="2xl"
            w="full"
          >
            <VStack spacing={8} w="full">
              <Heading
                size={{ base: 'xl', md: '2xl' }}
                bgGradient="linear(to-r, blue.500, purple.500)"
                bgClip="text"
                fontWeight="extrabold"
                textAlign="center"
              >
                Round 1 Complete!
              </Heading>

              <Text fontSize="xl" color={textColor} textAlign="center">
                Review all {questionsData.length} correct answers below:
              </Text>

              <SimpleGrid columns={{ base: 1, md: 2, xl: 3 }} spacing={6} w="full">
                {questionsData.map((q, index) => {
                  const qBook = q.book || (q.id % 2 === 1 ? 'Judges' : 'Galatians');
                  return (
                    <Box
                      key={q.id}
                      w="full"
                      p={6}
                      bg={summaryCardBg}
                      borderRadius="xl"
                      borderWidth="1px"
                      borderColor={optionBorder}
                      display="flex"
                      flexDirection="column"
                      justifyContent="flex-start"
                    >
                      <VStack align="stretch" spacing={4}>
                        <HStack justify="space-between" align="center" flexWrap="wrap" gap={2}>
                          <Badge colorScheme="blue" fontSize="sm" px={2.5} py={1}>
                            Q{index + 1}
                          </Badge>
                          <HStack spacing={2}>
                            {q.reference && (
                              <Badge colorScheme="gray" fontSize="xs" px={2.5} py={1}>
                                {q.reference}
                              </Badge>
                            )}
                            <Badge
                              colorScheme={qBook === 'Judges' ? 'teal' : 'purple'}
                              fontSize="xs"
                              px={2.5}
                              py={1}
                            >
                              {qBook}
                            </Badge>
                          </HStack>
                        </HStack>
                        <Text fontWeight="bold" fontSize="md" color={textColor}>
                          {q.question}
                        </Text>
                        <VStack align="stretch" spacing={2}>
                          {Object.entries(q.options).map(([key, value]) => {
                            const isCorrect = q.answer === key;
                            return (
                              <Box
                                key={key}
                                px={3}
                                py={2}
                                borderRadius="md"
                                bg={isCorrect ? correctBg : 'transparent'}
                                borderWidth={isCorrect ? '2px' : '1px'}
                                borderColor={isCorrect ? 'green.400' : optionBorder}
                                fontWeight={isCorrect ? 'bold' : 'normal'}
                                fontSize="sm"
                                display="flex"
                                alignItems="center"
                                gap={2}
                              >
                                <Box as="span" fontWeight="bold">
                                  {key.toUpperCase()}.
                                </Box>
                                <Box flex="1" color={textColor}>
                                  {value}
                                </Box>
                                {isCorrect && (
                                  <Badge colorScheme="green" fontSize="xs">
                                    Correct
                                  </Badge>
                                )}
                              </Box>
                            );
                          })}
                        </VStack>
                      </VStack>
                    </Box>
                  );
                })}
              </SimpleGrid>

              <HStack spacing={4} pt={4}>
                <MotionButton
                  size="lg"
                  colorScheme="purple"
                  variant="outline"
                  onClick={handleRestart}
                  whileHover={{ scale: 1.04 }}
                  whileTap={{ scale: 0.96 }}
                >
                  Restart Round 1
                </MotionButton>
                <MotionButton
                  size="lg"
                  colorScheme="blue"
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
      </Box>
    );
  }

  const isLowTime = autoAdvance && timeLeft <= 3;

  return (
    <Box minH="100vh" bgGradient={bgGradient} py={20} px={4} position="relative">
      <QuizAppBar
        showHome={true}
        showLogout={true}
        onHome={() => navigate('/')}
        onLogout={onLogout}
        title={`Round 1 — Question ${currentQuestionIndex + 1}`}
      />
      <Container maxW="container.xl" pt={10}>
        <MotionBox
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          bg={cardBg}
          borderRadius="2xl"
          p={{ base: 6, md: 12 }}
          boxShadow="2xl"
        >
          <VStack spacing={7}>
            <HStack justify="space-between" w="full" flexWrap="wrap" gap={3}>
              <HStack spacing={3} flexWrap="wrap">
                <Heading
                  size={{ base: 'md', md: 'xl' }}
                  bgGradient="linear(to-r, blue.500, purple.500)"
                  bgClip="text"
                  fontWeight="extrabold"
                >
                  Round 1 — Question {currentQuestionIndex + 1} of {questionsData.length}
                </Heading>
                <Badge
                  colorScheme={bookLabel === 'Judges' ? 'teal' : 'purple'}
                  fontSize="md"
                  px={3}
                  py={1}
                  borderRadius="full"
                >
                  {bookLabel}
                </Badge>
              </HStack>

              <HStack spacing={2.5} flexWrap="wrap">
                <Select
                  aria-label="Jump to question"
                  size="sm"
                  w="112px"
                  borderRadius="md"
                  value={currentQuestionIndex}
                  onChange={(e) => handleJumpToQuestion(Number(e.target.value))}
                >
                  {questionsData.map((q, idx) => (
                    <option key={q.id} value={idx}>
                      Q{idx + 1} ({q.book.slice(0, 3)})
                    </option>
                  ))}
                </Select>
                <Select
                  aria-label="Auto advance timer duration"
                  size="sm"
                  w="84px"
                  borderRadius="md"
                  value={timerDuration}
                  onChange={(e) => handleDurationChange(Number(e.target.value))}
                >
                  {TIMER_OPTIONS.map((sec) => (
                    <option key={sec} value={sec}>
                      {sec}s
                    </option>
                  ))}
                </Select>
                <Badge
                  colorScheme={autoAdvance ? 'green' : 'gray'}
                  fontSize="sm"
                  px={3}
                  py={1}
                >
                  {autoAdvance ? 'Auto Advance ON' : 'Auto Advance OFF'}
                </Badge>
                {autoAdvance && (
                  <Badge
                    colorScheme={isLowTime ? 'red' : 'blue'}
                    fontSize="sm"
                    px={3}
                    py={1}
                  >
                    {timeLeft}s
                  </Badge>
                )}
              </HStack>
            </HStack>

            <Progress
              value={
                autoAdvance
                  ? (timeLeft / timerDuration) * 100
                  : ((currentQuestionIndex + 1) / questionsData.length) * 100
              }
              colorScheme={isLowTime ? 'red' : 'blue'}
              size="md"
              borderRadius="full"
              w="full"
            />

            <Divider />

            <Box w="full">
              <Text
                fontSize={{ base: 'xl', md: '3xl' }}
                fontWeight="bold"
                color={textColor}
                mb={8}
                textAlign="center"
              >
                {currentQuestion.question}
              </Text>

              <SimpleGrid columns={1} spacing={4}>
                {Object.entries(currentQuestion.options).map(([key, value]) => (
                  <Box
                    key={key}
                    p={{ base: 4, md: 5 }}
                    bg={optionBg}
                    borderRadius="xl"
                    borderWidth="1px"
                    borderColor={optionBorder}
                  >
                    <HStack spacing={4}>
                      <Badge colorScheme="blue" fontSize="lg" px={4} py={1.5} borderRadius="md">
                        {key.toUpperCase()}
                      </Badge>
                      <Text fontSize={{ base: 'md', md: 'xl' }} color={textColor} fontWeight="medium">
                        {value}
                      </Text>
                    </HStack>
                  </Box>
                ))}
              </SimpleGrid>
            </Box>

            <Wrap spacing={4} pt={4} justify="center">
              <WrapItem>
                <MotionButton
                  size="lg"
                  colorScheme="gray"
                  onClick={handlePreviousQuestion}
                  isDisabled={currentQuestionIndex === 0}
                  whileHover={{ scale: 1.04 }}
                  whileTap={{ scale: 0.96 }}
                >
                  Previous
                </MotionButton>
              </WrapItem>

              <WrapItem>
                <MotionButton
                  size="lg"
                  colorScheme="blue"
                  onClick={() => setAutoAdvance((prev) => !prev)}
                  whileHover={{ scale: 1.04 }}
                  whileTap={{ scale: 0.96 }}
                >
                  {autoAdvance ? 'Pause Timer' : 'Auto Advance'}
                </MotionButton>
              </WrapItem>

              <WrapItem>
                <MotionButton
                  size="lg"
                  colorScheme="green"
                  onClick={handleNextQuestion}
                  whileHover={{ scale: 1.04 }}
                  whileTap={{ scale: 0.96 }}
                >
                  {currentQuestionIndex === questionsData.length - 1 ? 'Finish & Review' : 'Next'}
                </MotionButton>
              </WrapItem>
            </Wrap>

            <Text fontSize="sm" color={textColor} opacity={0.7} textAlign="center">
              Use Left / Right arrow keys to navigate • Space to toggle auto advance
            </Text>
          </VStack>
        </MotionBox>
      </Container>
    </Box>
  );
}
