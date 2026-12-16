import React, { useCallback, useEffect, useState } from 'react';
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
import {
  FiHome,
  FiLogOut,
  FiMaximize,
  FiMinimize,
  FiMoon,
  FiSun,
  FiVolume2,
  FiVolumeX,
} from 'react-icons/fi';
import { useBranding } from '../utils/useBranding';
import { useSoundMute } from '../utils/useSound';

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
  const { muted, toggleMute } = useSoundMute();
  const [isFullscreen, setIsFullscreen] = useState<boolean>(
    () => typeof document !== 'undefined' && Boolean(document.fullscreenElement)
  );
  const bg = useColorModeValue('whiteAlpha.900', 'gray.900');
  const border = useColorModeValue('gray.200', 'gray.700');
  const subtitleColor = useColorModeValue('blue.700', 'blue.200');
  const { conventionName, books } = useBranding();

  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener('fullscreenchange', handleFullscreenChange);
    return () => document.removeEventListener('fullscreenchange', handleFullscreenChange);
  }, []);

  const toggleFullscreen = useCallback(async () => {
    try {
      if (!document.fullscreenElement) {
        await document.documentElement.requestFullscreen();
      } else {
        await document.exitFullscreen();
      }
    } catch {
      // Ignore fullscreen permission errors in restricted contexts.
    }
  }, []);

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
      <Flex align="center" minW={{ base: '48px', md: '168px' }}>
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
      <Flex align="center" minW={{ base: '48px', md: '168px' }} justify="flex-end" gap={1}>
        <Tooltip label={muted ? 'Unmute sounds' : 'Mute sounds'} hasArrow>
          <IconButton
            aria-label={muted ? 'Unmute sounds' : 'Mute sounds'}
            icon={muted ? <FiVolumeX /> : <FiVolume2 />}
            onClick={toggleMute}
            variant="ghost"
            size="lg"
            fontSize="xl"
            color={muted ? 'red.400' : undefined}
          />
        </Tooltip>
        <Tooltip label={isFullscreen ? 'Exit fullscreen' : 'Enter fullscreen'} hasArrow>
          <IconButton
            aria-label={isFullscreen ? 'Exit fullscreen' : 'Enter fullscreen'}
            icon={isFullscreen ? <FiMinimize /> : <FiMaximize />}
            onClick={toggleFullscreen}
            variant="ghost"
            size="lg"
            fontSize="xl"
          />
        </Tooltip>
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
