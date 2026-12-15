import React from 'react';
import {
  Box,
  Button,
  VStack,
  Container,
  Heading,
  useColorModeValue,
  Divider,
} from '@chakra-ui/react';
import { motion } from 'framer-motion';
import { useNavigate, useParams } from 'react-router-dom';
import ReactMarkdown from 'react-markdown';
import instructionsRound1 from '../config/instructions-round1.md';
import instructionsRound2 from '../config/instructions-round2.md';
import QuizAppBar from '../components/QuizAppBar';

const MotionBox = motion(Box);
const MotionButton = motion(Button);

const roundToContent: Record<string, string> = {
  round1: instructionsRound1,
  round2: instructionsRound2,
};

export default function InstructionsScreen({ onLogout }: { onLogout: () => void }) {
  const { round } = useParams();
  const navigate = useNavigate();
  const isRound1 = round !== 'round2';
  const content = round && roundToContent[round] ? roundToContent[round] : instructionsRound1;

  const bgGradient = useColorModeValue(
    'linear(to-br, blue.50, purple.50)',
    'linear(to-br, gray.900, blue.900)'
  );
  const cardBg = useColorModeValue('white', 'gray.800');
  const textColor = useColorModeValue('gray.800', 'white');

  return (
    <Box minH="100vh" bgGradient={bgGradient} py={20} px={4} position="relative">
      <QuizAppBar
        showHome={true}
        showLogout={true}
        onHome={() => navigate('/')}
        onLogout={onLogout}
        title={isRound1 ? 'Round 1 Instructions' : 'Round 2 Instructions'}
      />
      <Container maxW="container.xl" pt={16} pb={12}>
        <MotionBox
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          bg={cardBg}
          borderRadius="2xl"
          p={{ base: 8, md: 16 }}
          boxShadow="2xl"
          textAlign="center"
          maxW="4xl"
          mx="auto"
          position="relative"
          zIndex={1}
        >
          <VStack spacing={8} align="center">
            <Heading
              size={{ base: 'xl', md: '2xl' }}
              bgGradient="linear(to-r, blue.500, purple.500)"
              bgClip="text"
              fontWeight="extrabold"
              letterSpacing="tight"
            >
              {isRound1 ? 'Round 1 Instructions' : 'Round 2 Instructions'}
            </Heading>
            <Divider />
            <Box
              w="full"
              textAlign="left"
              fontSize={{ base: 'lg', md: '2xl' }}
              color={textColor}
              sx={{
                'ul': {
                  paddingLeft: '1.5rem',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '0.85rem',
                },
                'li': {
                  lineHeight: 1.6,
                },
              }}
            >
              <ReactMarkdown>{content}</ReactMarkdown>
            </Box>

            <Box textAlign="center" pt={4}>
              <MotionButton
                size="lg"
                colorScheme={isRound1 ? 'blue' : 'purple'}
                h="16"
                fontSize="xl"
                fontWeight="bold"
                borderRadius="xl"
                boxShadow="lg"
                px={12}
                whileHover={{
                  scale: 1.04,
                  boxShadow:
                    '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)',
                }}
                whileTap={{ scale: 0.96 }}
                onClick={() => navigate(isRound1 ? '/round1' : '/round2')}
              >
                Start {isRound1 ? 'Round 1' : 'Round 2'}
              </MotionButton>
            </Box>
          </VStack>
        </MotionBox>
      </Container>
    </Box>
  );
}
