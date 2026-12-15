import React from 'react';
import {
  Flex,
  Box,
  IconButton,
  Heading,
  useColorMode,
  useColorModeValue,
  Tooltip,
  Text,
} from '@chakra-ui/react';
import { FiHome, FiLogOut, FiMoon, FiSun } from 'react-icons/fi';
import { useBranding } from '../utils/useBranding';

export default function QuizAppBar({
  showHome = true,
  showLogout = true,
  onHome,
  onLogout,
  title = '',
}: {
  showHome?: boolean;
  showLogout?: boolean;
  onHome?: () => void;
  onLogout?: () => void;
  title?: string;
}) {
  const { colorMode, toggleColorMode } = useColorMode();
  const bg = useColorModeValue('whiteAlpha.900', 'gray.900');
  const border = useColorModeValue('gray.200', 'gray.700');
  const subtitleColor = useColorModeValue('blue.700', 'blue.200');
  const { conventionName, books } = useBranding();

  return (
    <Flex
      as="nav"
      align="center"
      justify="space-between"
      position="fixed"
      top={0}
      left={0}
      w="100%"
      px={{ base: 4, md: 6 }}
      py={3}
      bg={bg}
      borderBottomWidth="1px"
      borderColor={border}
      zIndex={100}
      boxShadow="sm"
      backdropFilter="blur(8px)"
    >
      <Flex align="center" minW={{ base: '48px', md: '96px' }}>
        {showHome && (
          <Tooltip label="Home" hasArrow>
            <IconButton
              aria-label="Home"
              icon={<FiHome />}
              onClick={onHome}
              variant="ghost"
              size="lg"
              fontSize="2xl"
            />
          </Tooltip>
        )}
      </Flex>
      <Box flex="1" textAlign="center" px={2}>
        <Heading
          size={{ base: 'sm', md: 'md' }}
          bgGradient="linear(to-r, blue.500, purple.500)"
          bgClip="text"
          fontWeight="extrabold"
          letterSpacing="tight"
          noOfLines={1}
        >
          {conventionName}
        </Heading>
        <Text fontSize={{ base: 'xs', md: 'sm' }} color={subtitleColor} fontWeight="semibold">
          {title ? `${books} • ${title}` : books}
        </Text>
      </Box>
      <Flex align="center" minW={{ base: '48px', md: '96px' }} justify="flex-end" gap={1}>
        <Tooltip label={colorMode === 'light' ? 'Dark mode' : 'Light mode'} hasArrow>
          <IconButton
            aria-label={colorMode === 'light' ? 'Switch to dark mode' : 'Switch to light mode'}
            icon={colorMode === 'light' ? <FiMoon /> : <FiSun />}
            onClick={toggleColorMode}
            variant="ghost"
            size="lg"
            fontSize="xl"
          />
        </Tooltip>
        {showLogout && onLogout && (
          <Tooltip label="Logout" hasArrow>
            <IconButton
              aria-label="Logout"
              icon={<FiLogOut />}
              onClick={onLogout}
              variant="ghost"
              size="lg"
              fontSize="xl"
            />
          </Tooltip>
        )}
      </Flex>
    </Flex>
  );
}
