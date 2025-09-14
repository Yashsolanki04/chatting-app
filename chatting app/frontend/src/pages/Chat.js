import React, { useState, useEffect, useRef } from 'react';
import {
  Box,
  Grid,
  Paper,
  Typography,
  List,
  ListItem,
  ListItemAvatar,
  ListItemText,
  Avatar,
  TextField,
  IconButton,
  Badge,
  Divider,
  CircularProgress,
  InputAdornment,
  Menu,
  MenuItem
} from '@mui/material';
import {
  Send,
  AttachFile,
  MoreVert,
  Search,
  EmojiEmotions,
  Image,
  Mic,
  ArrowBack
} from '@mui/icons-material';
import { useAuthStore } from '../store/authStore';
import { useChatStore } from '../store/chatStore';

const Chat = () => {
  const [message, setMessage] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [showSearch, setShowSearch] = useState(false);
  const [anchorEl, setAnchorEl] = useState(null);
  const [selectedChat, setSelectedChat] = useState(null);
  const [isMobileView, setIsMobileView] = useState(window.innerWidth < 768);
  const [showChatList, setShowChatList] = useState(true);
  
  const messagesEndRef = useRef(null);
  const fileInputRef = useRef(null);
  
  const { user } = useAuthStore();
  const {
    chats,
    messages,
    loadingChats,
    loadingMessages,
    activeChat,
    onlineUsers,
    typingUsers,
    unreadCounts,
    initializeSocket,
    fetchChats,
    fetchMessages,
    sendMessage,
    setActiveChat,
    markMessagesAsRead
  } = useChatStore();
  
  // Initialize socket connection and fetch chats
  useEffect(() => {
    if (user && user._id) {
      initializeSocket();
      fetchChats();
    }
  }, [user, initializeSocket, fetchChats]);
  
  // Handle window resize for responsive layout
  useEffect(() => {
    const handleResize = () => {
      const mobile = window.innerWidth < 768;
      setIsMobileView(mobile);
      if (!mobile) {
        setShowChatList(true);
      }
    };
    
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);
  
  // Fetch messages when active chat changes
  useEffect(() => {
    if (activeChat) {
      fetchMessages(activeChat._id);
      markMessagesAsRead(activeChat._id);
      setSelectedChat(activeChat);
      
      if (isMobileView) {
        setShowChatList(false);
      }
    }
  }, [activeChat, fetchMessages, markMessagesAsRead, isMobileView]);
  
  // Scroll to bottom when messages change
  useEffect(() => {
    scrollToBottom();
  }, [messages]);
  
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };
  
  const handleSendMessage = () => {
    if (message.trim() && activeChat) {
      sendMessage({
        chatId: activeChat._id,
        content: message,
        contentType: 'text'
      });
      setMessage('');
    }
  };
  
  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };
  
  const handleFileUpload = (e) => {
    const file = e.target.files[0];
    if (file && activeChat) {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('chatId', activeChat._id);
      
      sendMessage({
        chatId: activeChat._id,
        content: file,
        contentType: file.type.startsWith('image/') ? 'image' : 'file'
      });
    }
  };
  
  const handleMenuOpen = (event) => {
    setAnchorEl(event.currentTarget);
  };
  
  const handleMenuClose = () => {
    setAnchorEl(null);
  };
  
  const handleChatSelect = (chat) => {
    setActiveChat(chat);
  };
  
  const handleBackToList = () => {
    setShowChatList(true);
  };
  
  const formatTime = (timestamp) => {
    if (!timestamp) return '';
    
    const date = new Date(timestamp);
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);
    
    if (date.toDateString() === today.toDateString()) {
      return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    } else if (date.toDateString() === yesterday.toDateString()) {
      return 'Yesterday';
    } else {
      return date.toLocaleDateString([], { month: 'short', day: 'numeric' });
    }
  };
  
  const getOtherUser = (chat) => {
    if (!chat || !chat.users) return { name: 'Unknown' };
    return chat.users.find(u => u._id !== user?._id) || { name: 'Unknown' };
  };
  
  const isOnline = (userId) => {
    return onlineUsers.includes(userId);
  };
  
  const renderChatList = () => {
    if (loadingChats) {
      return (
        <Box sx={{ display: 'flex', justifyContent: 'center', p: 3 }}>
          <CircularProgress />
        </Box>
      );
    }
    
    const filteredChats = chats.filter(chat => {
      const otherUser = getOtherUser(chat);
      return otherUser.name.toLowerCase().includes(searchQuery.toLowerCase());
    });
    
    return (
      <List sx={{ width: '100%', bgcolor: 'background.paper', p: 0 }}>
        {filteredChats.length > 0 ? (
          filteredChats.map(chat => {
            const otherUser = getOtherUser(chat);
            const isUserOnline = isOnline(otherUser._id);
            const unreadCount = unreadCounts[chat._id] || 0;
            
            return (
              <React.Fragment key={chat._id}>
                <ListItem
                  alignItems="flex-start"
                  button
                  selected={activeChat?._id === chat._id}
                  onClick={() => handleChatSelect(chat)}
                  sx={{
                    '&.Mui-selected': {
                      backgroundColor: 'action.selected'
                    }
                  }}
                >
                  <ListItemAvatar>
                    <Badge
                      overlap="circular"
                      anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
                      variant="dot"
                      sx={{
                        '& .MuiBadge-badge': {
                          backgroundColor: isUserOnline ? 'success.main' : 'transparent',
                          boxShadow: isUserOnline ? '0 0 0 2px white' : 'none'
                        }
                      }}
                    >
                      <Avatar alt={otherUser.name} src={otherUser.profilePicture} />
                    </Badge>
                  </ListItemAvatar>
                  <ListItemText
                    primary={
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <Typography variant="subtitle1" component="span">
                          {otherUser.name}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          {formatTime(chat.latestMessage?.createdAt)}
                        </Typography>
                      </Box>
                    }
                    secondary={
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <Typography
                          variant="body2"
                          color="text.secondary"
                          sx={{
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                            whiteSpace: 'nowrap',
                            maxWidth: '180px',
                            fontWeight: unreadCount > 0 ? 'bold' : 'normal'
                          }}
                        >
                          {typingUsers.includes(otherUser._id) ? (
                            <em>typing...</em>
                          ) : (
                            chat.latestMessage?.content || 'Start a conversation'
                          )}
                        </Typography>
                        {unreadCount > 0 && (
                          <Badge
                            badgeContent={unreadCount}
                            color="primary"
                            sx={{ ml: 1 }}
                          />
                        )}
                      </Box>
                    }
                  />
                </ListItem>
                <Divider variant="inset" component="li" />
              </React.Fragment>
            );
          })
        ) : (
          <Box sx={{ p: 3, textAlign: 'center' }}>
            <Typography color="text.secondary">
              No chats found
            </Typography>
          </Box>
        )}
      </List>
    );
  };
  
  const renderMessageArea = () => {
    if (!selectedChat) {
      return (
        <Box
          sx={{
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
            alignItems: 'center',
            height: '100%',
            bgcolor: 'background.default'
          }}
        >
          <Typography variant="h6" color="text.secondary">
            Select a chat to start messaging
          </Typography>
        </Box>
      );
    }
    
    const otherUser = getOtherUser(selectedChat);
    
    return (
      <Box sx={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
        {/* Chat header */}
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            p: 2,
            borderBottom: 1,
            borderColor: 'divider',
            bgcolor: 'background.paper'
          }}
        >
          {isMobileView && (
            <IconButton edge="start" onClick={handleBackToList} sx={{ mr: 1 }}>
              <ArrowBack />
            </IconButton>
          )}
          
          <Avatar
            alt={otherUser.name}
            src={otherUser.profilePicture}
            sx={{ mr: 2 }}
          />
          
          <Box sx={{ flexGrow: 1 }}>
            <Typography variant="subtitle1">
              {otherUser.name}
            </Typography>
            <Typography variant="caption" color="text.secondary">
              {isOnline(otherUser._id) ? 'Online' : 'Offline'}
            </Typography>
          </Box>
          
          <IconButton onClick={() => setShowSearch(!showSearch)}>
            <Search />
          </IconButton>
          
          <IconButton onClick={handleMenuOpen}>
            <MoreVert />
          </IconButton>
          
          <Menu
            anchorEl={anchorEl}
            open={Boolean(anchorEl)}
            onClose={handleMenuClose}
          >
            <MenuItem onClick={handleMenuClose}>View Profile</MenuItem>
            <MenuItem onClick={handleMenuClose}>Clear Chat</MenuItem>
            <MenuItem onClick={handleMenuClose}>Block User</MenuItem>
          </Menu>
        </Box>
        
        {/* Search bar (conditional) */}
        {showSearch && (
          <Box sx={{ p: 1, borderBottom: 1, borderColor: 'divider' }}>
            <TextField
              fullWidth
              placeholder="Search in conversation"
              size="small"
              variant="outlined"
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <Search fontSize="small" />
                  </InputAdornment>
                ),
              }}
            />
          </Box>
        )}
        
        {/* Messages area */}
        <Box
          sx={{
            flexGrow: 1,
            overflowY: 'auto',
            p: 2,
            bgcolor: 'background.default'
          }}
        >
          {loadingMessages ? (
            <Box sx={{ display: 'flex', justifyContent: 'center', p: 3 }}>
              <CircularProgress />
            </Box>
          ) : messages.length > 0 ? (
            messages.map((msg) => {
              const isOwnMessage = msg.sender._id === user?._id;
              
              return (
                <Box
                  key={msg._id}
                  sx={{
                    display: 'flex',
                    justifyContent: isOwnMessage ? 'flex-end' : 'flex-start',
                    mb: 2
                  }}
                >
                  {!isOwnMessage && (
                    <Avatar
                      alt={msg.sender.name}
                      src={msg.sender.profilePicture}
                      sx={{ width: 32, height: 32, mr: 1, mt: 0.5 }}
                    />
                  )}
                  
                  <Box
                    sx={{
                      maxWidth: '70%',
                      p: 2,
                      borderRadius: 2,
                      bgcolor: isOwnMessage ? 'primary.main' : 'background.paper',
                      color: isOwnMessage ? 'primary.contrastText' : 'text.primary',
                      position: 'relative'
                    }}
                  >
                    {msg.contentType === 'text' && (
                      <Typography variant="body1">{msg.content}</Typography>
                    )}
                    
                    {msg.contentType === 'image' && (
                      <Box
                        component="img"
                        src={msg.content}
                        alt="Image"
                        sx={{
                          maxWidth: '100%',
                          maxHeight: '200px',
                          borderRadius: 1
                        }}
                      />
                    )}
                    
                    {msg.contentType === 'file' && (
                      <Box
                        sx={{
                          display: 'flex',
                          alignItems: 'center',
                          p: 1,
                          borderRadius: 1,
                          bgcolor: 'action.hover'
                        }}
                      >
                        <AttachFile sx={{ mr: 1 }} />
                        <Typography variant="body2">
                          {msg.content.split('/').pop()}
                        </Typography>
                      </Box>
                    )}
                    
                    <Typography
                      variant="caption"
                      sx={{
                        display: 'block',
                        mt: 0.5,
                        color: isOwnMessage ? 'rgba(255,255,255,0.7)' : 'text.secondary',
                        textAlign: 'right'
                      }}
                    >
                      {formatTime(msg.createdAt)}
                    </Typography>
                  </Box>
                </Box>
              );
            })
          ) : (
            <Box sx={{ textAlign: 'center', p: 3 }}>
              <Typography color="text.secondary">
                No messages yet. Start a conversation!
              </Typography>
            </Box>
          )}
          <div ref={messagesEndRef} />
        </Box>
        
        {/* Message input area */}
        <Box
          sx={{
            p: 2,
            borderTop: 1,
            borderColor: 'divider',
            bgcolor: 'background.paper'
          }}
        >
          <Box sx={{ display: 'flex', alignItems: 'center' }}>
            <IconButton onClick={() => fileInputRef.current.click()}>
              <AttachFile />
            </IconButton>
            <input
              type="file"
              ref={fileInputRef}
              style={{ display: 'none' }}
              onChange={handleFileUpload}
            />
            
            <IconButton>
              <EmojiEmotions />
            </IconButton>
            
            <TextField
              fullWidth
              placeholder="Type a message"
              variant="outlined"
              size="small"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              onKeyPress={handleKeyPress}
              sx={{ mx: 1 }}
              multiline
              maxRows={4}
            />
            
            <IconButton>
              <Mic />
            </IconButton>
            
            <IconButton color="primary" onClick={handleSendMessage} disabled={!message.trim()}>
              <Send />
            </IconButton>
          </Box>
        </Box>
      </Box>
    );
  };
  
  return (
    <Box sx={{ height: '100vh', display: 'flex', flexDirection: 'column' }}>
      <Box sx={{ flexGrow: 1, overflow: 'hidden' }}>
        <Grid container sx={{ height: '100%' }}>
          {/* Chat list */}
          {(!isMobileView || showChatList) && (
            <Grid
              item
              xs={12}
              md={4}
              sx={{
                height: '100%',
                borderRight: 1,
                borderColor: 'divider',
                display: 'flex',
                flexDirection: 'column'
              }}
            >
              <Box sx={{ p: 2, borderBottom: 1, borderColor: 'divider' }}>
                <TextField
                  fullWidth
                  placeholder="Search chats"
                  size="small"
                  variant="outlined"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <Search fontSize="small" />
                      </InputAdornment>
                    ),
                  }}
                />
              </Box>
              <Box sx={{ flexGrow: 1, overflow: 'auto' }}>
                {renderChatList()}
              </Box>
            </Grid>
          )}
          
          {/* Message area */}
          {(!isMobileView || !showChatList) && (
            <Grid item xs={12} md={8} sx={{ height: '100%' }}>
              {renderMessageArea()}
            </Grid>
          )}
        </Grid>
      </Box>
    </Box>
  );
};

export default Chat;