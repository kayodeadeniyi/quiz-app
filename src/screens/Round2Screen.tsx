import React, { useState, useEffect } from 'react';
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
  useDisclosure,
} from '@chakra-ui/react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import questionsData from '../config/questions-round2.json';
import { useSound } from '../utils/useSound';
import QuizAppBar from '../components/QuizAppBar';
import Confetti from 'react-confetti';

const MotionBox = motion(Box);
const MotionButton = motion(Button);

export default function Round2Screen({ onLogout }: { onLogout: () => void }) {
  const [selectedQuestion, setSelectedQuestion] = useState<number | null>(null);
  const [showAnswer, setShowAnswer] = useState(false);
  const [answeredQuestions, setAnsweredQuestions] = useState<Set<number>>(new Set());
  const [lockedAnswer, setLockedAnswer] = useState<string | null>(null);
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);
  const [confetti, setConfetti] = useState(false);
  const [confettiRecycle, setConfettiRecycle] = useState(true);
  const navigate = useNavigate();
  const playSound = useSound();
  const { isOpen, onOpen, onClose } = useDisclosure();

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

  const currentQuestion = selectedQuestion !== null ? questionsData[selectedQuestion] : null;
  const currentBook = currentQuestion
    ? currentQuestion.id % 2 === 1
      ? 'Judges'
      : 'Galatians'
    : '';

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

  const handleQuestionSelect = (index: number) => {
    playSound('select.mp3');
    setSelectedQuestion(index);
    setShowAnswer(false);
    setLockedAnswer(null);
    setSelectedAnswer(null);
    onOpen();
  };

  const handleSelectAnswer = (key: string) => {
    if (!showAnswer) {
      setSelectedAnswer(key);
    }
  };

  const handleRevealAnswer = () => {
    setShowAnswer(true);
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
  };

  const handleCloseModal = () => {
    onClose();
    setSelectedQuestion(null);
    setShowAnswer(false);
    setLockedAnswer(null);
    setSelectedAnswer(null);
    setConfetti(false);
  };

  const handleResetBoard = () => {
    setAnsweredQuestions(new Set());
  };

  return (
    <Box minH="100vh" bgGradient={bgGradient} py={20} px={4} position="relative">
      <QuizAppBar showHome={true} showLogout={true} onHome={() => navigate('/')} onLogout={onLogout} title="Round 2 — Question Board" />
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
          <VStack spacing={7}>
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
                  Select a question number to begin
                </Text>
                <Badge colorScheme="green" fontSize="sm" px={3} py={1} borderRadius="full">
                  {answeredQuestions.size} / {questionsData.length} answered
                </Badge>
              </HStack>
            </Box>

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
                    onClick={() => handleQuestionSelect(index)}
                    whileHover={isAnswered ? undefined : { scale: 1.05 }}
                    whileTap={isAnswered ? undefined : { scale: 0.95 }}
                    isDisabled={isAnswered}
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
                  onClick={handleResetBoard}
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
            <HStack px={{ base: 6, md: 10 }} py={6} justify="space-between" pr={14}>
              <Heading size={{ base: 'lg', md: 'xl' }} color="white" fontWeight="extrabold">
                Question {selectedQuestion !== null ? selectedQuestion + 1 : ''}
              </Heading>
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
          </ModalHeader>
          <ModalCloseButton size="lg" color="white" top={5} right={4} />
          <ModalBody pb={10} px={{ base: 6, md: 12 }} pt={8}>
            {confetti && (
              <Confetti
                width={window.innerWidth}
                height={window.innerHeight}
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
                <VStack spacing={7} align="stretch">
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

                  <HStack justify="center" pt={2}>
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
                    )}
                  </HStack>
                </VStack>
              </motion.div>
            )}
          </ModalBody>
        </ModalContent>
      </Modal>
    </Box>
  );
}
