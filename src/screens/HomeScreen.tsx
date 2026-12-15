import React from 'react';
import {
  Badge,
  Box,
  Button,
  Text,
  VStack,
  Container,
  Heading,
  useColorModeValue,
} from '@chakra-ui/react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import QuizAppBar from '../components/QuizAppBar';
import { useBranding } from '../utils/useBranding';
import round1Questions from '../config/questions-round1.json';
import round2Questions from '../config/questions-round2.json';

const MotionBox = motion(Box);
const MotionButton = motion(Button);

export default function HomeScreen({ onLogout }: { onLogout: () => void }) {
  const navigate = useNavigate();
  const { conventionName, books } = useBranding();
  const bgGradient = useColorModeValue(
    'linear(to-br, blue.50, purple.50)',
    'linear(to-br, gray.900, blue.900)'
  );
  const cardBg = useColorModeValue('white', 'gray.800');
  const textColor = useColorModeValue('gray.800', 'white');
  const watermarkColor = useColorModeValue('blue.200', 'blue.900');

  return (
    <Box
      minH="100vh"
      bgGradient={bgGradient}
      px={4}
      position="relative"
      display="flex"
      alignItems="center"
      justifyContent="center"
      overflow="hidden"
    >
      <Box
        position="absolute"
        top="50%"
        left="50%"
        transform="translate(-50%, -50%)"
        zIndex={0}
        pointerEvents="none"
        opacity={0.07}
        fontSize={{ base: '4xl', md: '7xl', xl: '9xl' }}
        fontWeight="extrabold"
        color={watermarkColor}
        textAlign="center"
        userSelect="none"
        whiteSpace="nowrap"
      >
        {conventionName}
      </Box>
      <QuizAppBar showHome={false} showLogout={true} onLogout={onLogout} title="Quiz Home" />
      <Container maxW="container.md" pt={24} pb={12}>
        <MotionBox
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          bg={cardBg}
          borderRadius="2xl"
          p={{ base: 8, md: 12 }}
          boxShadow="2xl"
          textAlign="center"
          position="relative"
          zIndex={1}
        >
          <VStack spacing={8}>
            <MotionBox
              initial={{ scale: 0.9 }}
              animate={{ scale: 1 }}
              transition={{ duration: 0.5, delay: 0.15 }}
            >
              <Badge
                colorScheme="purple"
                fontSize="md"
                px={4}
                py={1.5}
                borderRadius="full"
                mb={4}
              >
                Books: {books}
              </Badge>
              <Heading
                size={{ base: 'xl', md: '2xl' }}
                bgGradient="linear(to-r, blue.500, purple.500)"
                bgClip="text"
                fontWeight="extrabold"
                letterSpacing="tight"
              >
                Bible Quiz Home
              </Heading>
              <Text fontSize={{ base: 'lg', md: 'xl' }} color={textColor} opacity={0.8} mt={3}>
                Select a round to review the rules and begin.
              </Text>
            </MotionBox>

            <VStack spacing={5} w="full" maxW="md">
              <MotionButton
                size="lg"
                colorScheme="blue"
                w="full"
                h="16"
                fontSize={{ base: 'lg', md: 'xl' }}
                fontWeight="bold"
                borderRadius="xl"
                boxShadow="lg"
                whileHover={{
                  scale: 1.03,
                  boxShadow:
                    '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)',
                }}
                whileTap={{ scale: 0.97 }}
                onClick={() => navigate('/instructions/round1')}
              >
                Start Round 1 ({round1Questions.length} Questions)
              </MotionButton>

              <MotionButton
                size="lg"
                colorScheme="purple"
                w="full"
                h="16"
                fontSize={{ base: 'lg', md: 'xl' }}
                fontWeight="bold"
                borderRadius="xl"
                boxShadow="lg"
                whileHover={{
                  scale: 1.03,
                  boxShadow:
                    '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)',
                }}
                whileTap={{ scale: 0.97 }}
                onClick={() => navigate('/instructions/round2')}
              >
                Start Round 2 ({round2Questions.length}-Question Board)
              </MotionButton>

              <MotionButton
                size="lg"
                variant="outline"
                colorScheme="gray"
                w="full"
                h="14"
                fontSize="lg"
                borderRadius="xl"
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={onLogout}
              >
                Logout
              </MotionButton>
            </VStack>
          </VStack>
        </MotionBox>
      </Container>
    </Box>
  );
}
