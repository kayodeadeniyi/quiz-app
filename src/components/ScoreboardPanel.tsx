import React, { useState } from 'react';
import {
  Badge,
  Box,
  Button,
  Collapse,
  HStack,
  IconButton,
  Input,
  Select,
  SimpleGrid,
  Text,
  VStack,
  useColorModeValue,
} from '@chakra-ui/react';
import {
  FiAward,
  FiChevronDown,
  FiChevronUp,
  FiMinus,
  FiPlus,
  FiRotateCcw,
  FiTrash2,
  FiUserPlus,
} from 'react-icons/fi';

export interface ScoreboardContestant {
  id: string;
  name: string;
  score: number;
}

const POINT_STEPS = [1, 2, 5, 10];

interface ScoreboardPanelProps {
  contestants: ScoreboardContestant[];
  pointStep: number;
  isOpen: boolean;
  onToggleOpen: () => void;
  onPointStepChange: (step: number) => void;
  onAdjustScore: (contestantId: string, delta: number) => void;
  onRenameContestant: (contestantId: string, name: string) => void;
  onAddContestant: (name: string) => void;
  onRemoveContestant: (contestantId: string) => void;
  onResetScores: () => void;
}

export default function ScoreboardPanel({
  contestants,
  pointStep,
  isOpen,
  onToggleOpen,
  onPointStepChange,
  onAdjustScore,
  onRenameContestant,
  onAddContestant,
  onRemoveContestant,
  onResetScores,
}: ScoreboardPanelProps) {
  const [newContestantName, setNewContestantName] = useState('');

  const panelBg = useColorModeValue('gray.50', 'gray.750');
  const cardBg = useColorModeValue('white', 'gray.800');
  const leaderBg = useColorModeValue('yellow.50', 'yellow.900');
  const borderColor = useColorModeValue('gray.200', 'gray.600');
  const textColor = useColorModeValue('gray.800', 'white');

  const maxScore = contestants.reduce((max, c) => Math.max(max, c.score), 0);
  const leaders = maxScore > 0 ? contestants.filter((c) => c.score === maxScore) : [];
  const leaderSummary =
    leaders.length === 1
      ? `Leader: ${leaders[0].name} (${leaders[0].score})`
      : leaders.length > 1
      ? `Tied: ${leaders.map((l) => l.name).join(', ')} (${maxScore})`
      : `${contestants.length} contestant${contestants.length === 1 ? '' : 's'}`;

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newContestantName.trim();
    const label = trimmed || `Contestant ${contestants.length + 1}`;
    onAddContestant(label);
    setNewContestantName('');
  };

  return (
    <Box w="full" borderWidth="1px" borderColor={borderColor} borderRadius="xl" bg={panelBg} overflow="hidden">
      <HStack
        px={4}
        py={3}
        justify="space-between"
        cursor="pointer"
        onClick={onToggleOpen}
        flexWrap="wrap"
        gap={2}
      >
        <HStack spacing={2.5}>
          <Box as={FiAward} color="purple.500" fontSize="lg" />
          <Text fontWeight="bold" fontSize="md" color={textColor}>
            Contestant Scoreboard
          </Text>
          <Badge colorScheme={leaders.length > 0 ? 'purple' : 'gray'} borderRadius="full" px={2.5} py={0.5}>
            {leaderSummary}
          </Badge>
        </HStack>
        <Button
          size="sm"
          variant="ghost"
          rightIcon={isOpen ? <FiChevronUp /> : <FiChevronDown />}
          onClick={(e) => {
            e.stopPropagation();
            onToggleOpen();
          }}
        >
          {isOpen ? 'Hide' : 'Show'}
        </Button>
      </HStack>

      <Collapse in={isOpen} animateOpacity>
        <VStack spacing={4} p={4} pt={1} align="stretch">
          <SimpleGrid columns={{ base: 1, sm: 2, md: 3, lg: 4 }} spacing={3}>
            {contestants.map((contestant) => {
              const isLeader = maxScore > 0 && contestant.score === maxScore;
              return (
                <Box
                  key={contestant.id}
                  p={3}
                  bg={isLeader ? leaderBg : cardBg}
                  borderWidth="2px"
                  borderColor={isLeader ? 'yellow.400' : borderColor}
                  borderRadius="lg"
                  boxShadow="sm"
                >
                  <VStack spacing={2.5} align="stretch">
                    <HStack justify="space-between" spacing={1}>
                      <Input
                        size="sm"
                        variant="unstyled"
                        fontWeight="bold"
                        fontSize="md"
                        color={textColor}
                        value={contestant.name}
                        onChange={(e) => onRenameContestant(contestant.id, e.target.value)}
                        aria-label={`Rename ${contestant.name}`}
                      />
                      {contestants.length > 1 && (
                        <IconButton
                          aria-label={`Remove ${contestant.name}`}
                          icon={<FiTrash2 />}
                          size="xs"
                          variant="ghost"
                          colorScheme="red"
                          onClick={() => onRemoveContestant(contestant.id)}
                        />
                      )}
                    </HStack>

                    <HStack justify="space-between" align="center">
                      <IconButton
                        aria-label={`Subtract ${pointStep} from ${contestant.name}`}
                        icon={<FiMinus />}
                        size="sm"
                        colorScheme="red"
                        variant="outline"
                        onClick={() => onAdjustScore(contestant.id, -pointStep)}
                      />
                      <Text fontSize="2xl" fontWeight="extrabold" color={textColor}>
                        {contestant.score}
                      </Text>
                      <IconButton
                        aria-label={`Add ${pointStep} to ${contestant.name}`}
                        icon={<FiPlus />}
                        size="sm"
                        colorScheme="green"
                        onClick={() => onAdjustScore(contestant.id, pointStep)}
                      />
                    </HStack>
                  </VStack>
                </Box>
              );
            })}
          </SimpleGrid>

          <HStack justify="space-between" flexWrap="wrap" gap={3} pt={1}>
            <HStack as="form" onSubmit={handleAddSubmit} spacing={2}>
              <Input
                size="sm"
                w={{ base: '160px', md: '210px' }}
                bg={cardBg}
                borderRadius="md"
                placeholder="Add contestant"
                value={newContestantName}
                onChange={(e) => setNewContestantName(e.target.value)}
              />
              <Button
                type="submit"
                size="sm"
                colorScheme="blue"
                leftIcon={<FiUserPlus />}
                isDisabled={contestants.length >= 12}
              >
                Add
              </Button>
            </HStack>

            <HStack spacing={2.5} flexWrap="wrap">
              <HStack spacing={1.5}>
                <Text fontSize="xs" color={textColor} opacity={0.75} whiteSpace="nowrap">
                  Step:
                </Text>
                <Select
                  aria-label="Score increment"
                  size="sm"
                  w="84px"
                  bg={cardBg}
                  borderRadius="md"
                  value={pointStep}
                  onChange={(e) => onPointStepChange(Number(e.target.value))}
                >
                  {POINT_STEPS.map((step) => (
                    <option key={step} value={step}>
                      ±{step} pt{step === 1 ? '' : 's'}
                    </option>
                  ))}
                </Select>
              </HStack>

              <Button
                size="sm"
                variant="outline"
                colorScheme="orange"
                leftIcon={<FiRotateCcw />}
                onClick={onResetScores}
                isDisabled={contestants.every((c) => c.score === 0)}
              >
                Reset Scores
              </Button>
            </HStack>
          </HStack>
        </VStack>
      </Collapse>
    </Box>
  );
}
