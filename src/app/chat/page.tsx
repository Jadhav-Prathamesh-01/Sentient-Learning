'use client';

import React, { useState, useEffect, useRef } from 'react';
import { useSupabaseAuth } from '../../hooks/useSupabaseAuth';
import { supabase } from '../../lib/supabase';
import Header from '../../components/Header';
import { extractCollegeCodeFromTableName, generateCollegeCode } from '../../utils/collegeCodeGenerator';

// Helper function to clean table names (remove public. prefix)
const cleanTableName = (tableName: string): string => {
  return tableName.replace(/^public\./, '').toLowerCase();
};

interface Message {
  id: string;
  sender_id: number;
  sender_name: string;
  sender_role: string;
  content: string;
  created_at: string;
  chat_id: string;
  is_group_message: boolean;
  message_type: string;
}

interface Chat {
  id: string;
  name: string;
  type: 'group' | 'direct';
  created_by: number;
  college_code: string;
  created_at: string;
  last_message?: string;
  last_message_time?: string;
  unread_count?: number;
  participants: ChatParticipant[];
}

interface ChatParticipant {
  id: number;
  name: string;
  email: string;
  role: string;
  avatar?: string;
  is_online?: boolean;
}

const ChatPage = () => {
  const { user, loading } = useSupabaseAuth();
  const [chats, setChats] = useState<Chat[]>([]);
  const [selectedChat, setSelectedChat] = useState<Chat | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [allMessages, setAllMessages] = useState<Message[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [userCollegeCode, setUserCollegeCode] = useState<string | null>(null);
  const [userRole, setUserRole] = useState<string | null>(null);
  const [showGroupCreator, setShowGroupCreator] = useState(false);
  const [newGroupName, setNewGroupName] = useState('');
  const [newGroupDescription, setNewGroupDescription] = useState('');
  const [availableMembers, setAvailableMembers] = useState<ChatParticipant[]>([]);
  const [selectedMembers, setSelectedMembers] = useState<number[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [showMemberDialog, setShowMemberDialog] = useState(false);
  const [isMobileChatOpen, setIsMobileChatOpen] = useState(false);
  const [readMessages, setReadMessages] = useState<Set<string>>(new Set());
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  // Calculate unread count for a specific chat
  const getUnreadCount = (chatId: string, allMessages: Message[]) => {
    if (!user) return 0;
    
    const chatMessages = allMessages.filter(msg => msg.chat_id === chatId);
    const unreadMessages = chatMessages.filter(msg => 
      msg.sender_id !== user.id && !readMessages.has(msg.id)
    );
    
    return unreadMessages.length;
  };

  // Mark messages as read when chat is opened
  const markMessagesAsRead = (chatId: string, messages: Message[]) => {
    if (!user) return;
    
    const chatMessages = messages.filter(msg => 
      msg.chat_id === chatId && msg.sender_id !== user.id
    );
    
    const messageIds = chatMessages.map(msg => msg.id);
    setReadMessages(prev => {
      const newSet = new Set(prev);
      messageIds.forEach(id => newSet.add(id));
      return newSet;
    });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  useEffect(() => {
    if (user) {
      
      // First check if user data already has college_code from localStorage
      if (user.college_code) {
        setUserCollegeCode(user.college_code);
        setUserRole(user.user_role);
      } else if (user.login_source && user.login_source.includes('college_table')) {
        // Extract college code from login_source (e.g., "college_table_rit1855_students")
        const tableName = user.login_source.replace('college_table_', '');
        const collegeCode = extractCollegeCodeFromTableName(tableName) || 
                           tableName.replace('_students', '').replace('_teachers', '');
        setUserCollegeCode(collegeCode);
        setUserRole(user.user_role);
      } else {
        fetchUserData();
      }
    }
  }, [user]);

  useEffect(() => {
    if (userCollegeCode) {
      fetchAllMessages();
      fetchChats();
      fetchAvailableMembers();
    }
  }, [userCollegeCode]);

  // Update chats with real-time unread counts when allMessages changes
  useEffect(() => {
    if (allMessages.length > 0 && chats.length > 0) {
      setChats(prevChats => 
        prevChats.map(chat => ({
          ...chat,
          unread_count: getUnreadCount(chat.id, allMessages)
        }))
      );
    }
  }, [allMessages, readMessages]);

  useEffect(() => {
    if (selectedChat) {
      fetchMessages(selectedChat.id);
      
      // Mark messages as read when chat is selected
      markChatAsRead(selectedChat.id);
      
      // Try real-time subscription first
      const unsubscribe = subscribeToMessages(selectedChat.id);
      
      // Fallback: Set up polling every 2 seconds if real-time fails
      const pollInterval = setInterval(() => {
        fetchMessages(selectedChat.id);
      }, 2000);
      
      // Cleanup subscription and polling when chat changes or component unmounts
      return () => {
        if (unsubscribe) unsubscribe();
        clearInterval(pollInterval);
      };
    }
  }, [selectedChat]);

  const markChatAsRead = async (chatId: string) => {
    if (!user) return;
    
    try {
      // Update unread count to 0 for this chat in the chats state
      setChats(prevChats => {
        const updatedChats = prevChats.map(chat => 
          chat.id === chatId 
            ? { ...chat, unread_count: 0 }
            : chat
        );
        return updatedChats;
      });
      
      // Mark messages as read in our tracking system
      markMessagesAsRead(chatId, allMessages);
    } catch (error) {
      // Silent error handling
    }
  };

  const fetchUserData = async () => {
    try {
      
      // First try main users table
      const { data: profile, error: profileError } = await supabase
        .from('users')
        .select('college_code, user_role, institution_name, year_established, email')
        .eq('email', user?.email)
        .single();

      if (profile) {
        setUserRole(profile.user_role);
        
        // If college_code exists, use it
        if (profile.college_code) {
          setUserCollegeCode(profile.college_code);
          return;
        }
        
        // For admin users, generate college_code from institution_name and year_established
        if (profile.user_role === 'admin' && profile.institution_name && profile.year_established) {
          try {
            const { generateCollegeCode } = await import('@/utils/collegeCodeGenerator');
            const generatedCollegeCode = generateCollegeCode(profile.institution_name, profile.year_established);
            setUserCollegeCode(generatedCollegeCode);
            
            // Also update the user data in localStorage with the generated college code
            const updatedUser = {
              ...user,
              college_code: generatedCollegeCode
            };
            localStorage.setItem('user', JSON.stringify(updatedUser));
            return;
          } catch (error) {
            // If generation fails, continue to college table search
          }
        }
      }

      // If not found in main table, check college-specific tables
      
      // Get all possible college tables from users table
      const { data: allUsers } = await supabase
        .from('users')
        .select('college_code, institution_code')
        .or('college_code.not.is.null,institution_code.not.is.null');

      const collegeTables = new Set();
      allUsers?.forEach(user => {
        if (user.college_code) collegeTables.add(user.college_code);
        if (user.institution_code) collegeTables.add(user.institution_code);
      });


      // If no tables found, try common college table patterns
      if (collegeTables.size === 0) {
        const commonPatterns = [
          'mit_students', 'mit_teachers',
          'stanford_students', 'stanford_teachers', 
          'harvard_students', 'harvard_teachers',
          'test_students', 'test_teachers',
          'demo_students', 'demo_teachers'
        ];
        commonPatterns.forEach(pattern => collegeTables.add(pattern));
      }

      // Check each college table
      for (const tableName of collegeTables) {
        try {
          const { data: collegeUserData, error: collegeError } = await supabase
            .from(tableName as string)
            .select('college_code, user_role, institution_code')
            .eq('email', user?.email)
            .single();


          if (!collegeError && collegeUserData) {
            // Use college_code if available, otherwise use table name
            const collegeCode = collegeUserData.college_code || 
                              collegeUserData.institution_code || 
                              (tableName as string).replace('_students', '').replace('_teachers', '');
            
            setUserCollegeCode(collegeCode);
            setUserRole(collegeUserData.user_role);
            return;
          }
        } catch (collegeTableError) {
          continue;
        }
      }

    } catch (error) {
    }
  };

  const fetchAvailableMembers = async () => {
    if (!userCollegeCode) {
      return;
    }

    try {
      let allMembers: any[] = [];
      const userRole = user?.user_role;

      // Try multiple table name patterns for the college
      const possibleTableNames = [
        userCollegeCode,                    // e.g., "rit1855"
        `${userCollegeCode}_students`,      // e.g., "rit1855_students" 
        `${userCollegeCode}_teachers`,      // e.g., "rit1855_teachers"
      ];

      for (const tableName of possibleTableNames) {
        const cleanTable = cleanTableName(tableName);
        
        try {
          const { data: collegeData, error: collegeError } = await supabase
            .from(cleanTable)
            .select('*');

          if (collegeError) {
            // Check if it's an RLS/permission error
            if (collegeError.code === '42501' || collegeError.message.includes('permission') || collegeError.message.includes('policy')) {
              alert('RLS (Row Level Security) is blocking access. Please run the setup-chat-database-no-rls.sql script in your Supabase SQL editor to disable RLS for chat tables.');
              return;
            }
            // Continue to next table if this one doesn't exist
            continue;
          }
          
          if (!collegeError && collegeData && collegeData.length > 0) {
            const formattedMembers = collegeData.map((member: any) => ({
              id: member.id,
              name: member.full_name || member.name || member.email,
              email: member.email,
              role: member.user_role || member.role || 'student'
            }));
            const filteredMembers = formattedMembers.filter(member => member.email !== user?.email);
            allMembers = [...allMembers, ...filteredMembers];
          }
        } catch (tableCheckError) {
          // Table doesn't exist or error accessing it, continue to next
          continue;
        }
      }

      // Also check main users table for any members with this college code
      try {
        const { data: mainUsersData, error: mainUsersError } = await supabase
          .from('users')
          .select('*')
          .eq('college_code', userCollegeCode);

        if (mainUsersError) {
          // Check if it's an RLS/permission error
          if (mainUsersError.code === '42501' || mainUsersError.message.includes('permission') || mainUsersError.message.includes('policy')) {
            alert('RLS (Row Level Security) is blocking access. Please run the setup-chat-database-no-rls.sql script in your Supabase SQL editor to disable RLS for chat tables.');
            return;
          }
        }
        
        if (!mainUsersError && mainUsersData && mainUsersData.length > 0) {
          const filteredMainUsers = mainUsersData.filter(mainUser => mainUser.email !== user?.email);
          allMembers = [...allMembers, ...filteredMainUsers];
        } else {
          // Try to find admin users and generate college code from institution_name and year_established
          const { data: adminUsersData, error: adminUsersError } = await supabase
            .from('users')
            .select('*')
            .eq('user_role', 'admin');
          
          if (!adminUsersError && adminUsersData && adminUsersData.length > 0) {
            // Filter admins that belong to this college by generating college code from their institution data
            const relevantAdmins = adminUsersData.filter(admin => {
              const isNotCurrentUser = admin.email !== user?.email;
              
              // Generate college code from institution_name and year_established
              let adminCollegeCode = null;
              if (admin.institution_name && admin.year_established) {
                try {
                  adminCollegeCode = generateCollegeCode(admin.institution_name, admin.year_established.toString());
                } catch (error) {
                  // Error generating college code
                }
              }
              
              // Check if admin belongs to this college - match generated code with user's college code
              const belongsToCollege = adminCollegeCode === userCollegeCode;
              
              return belongsToCollege && isNotCurrentUser;
            });
            
            allMembers = [...allMembers, ...relevantAdmins];
          }
        }
      } catch (mainUsersError) {
        // Exception accessing main users table
      }

      // Remove duplicates based on email
      const uniqueMembers = allMembers.filter((member, index, self) => 
        index === self.findIndex(m => m.email === member.email)
      );

      // Apply role-based filtering
      let finalMembers = uniqueMembers;
      if (userRole === 'student') {
        // Students can see all members
        finalMembers = uniqueMembers;
      } else if (userRole === 'teacher' || userRole === 'admin') {
        // Teachers/Admins can see both students and teachers
        finalMembers = uniqueMembers;
      }

      // Convert to ChatParticipant format
      const members: ChatParticipant[] = finalMembers.map(member => ({
        id: member.id,
        name: member.full_name || member.student_name || member.teacher_name || member.name || member.email,
        email: member.email,
        role: member.user_role || member.role,
        is_online: false
      }));

      setAvailableMembers(members);
    } catch (error) {
      setAvailableMembers([]);
    }
  };

  // Fetch all messages for unread count calculation
  const fetchAllMessages = async () => {
    if (!userCollegeCode || !user) return;
    
    try {
      const { data: allMessagesData, error } = await supabase
        .from('chat_messages')
        .select('*')
        .order('created_at', { ascending: true });

      if (error) {
        return;
      }

      const formattedMessages: Message[] = allMessagesData?.map(msg => ({
        id: msg.id,
        sender_id: msg.sender_id,
        sender_name: msg.sender_name || 'Unknown',
        sender_role: msg.sender_role || 'student',
        content: msg.content,
        created_at: msg.created_at,
        chat_id: msg.group_id,
        is_group_message: msg.is_group_message,
        message_type: msg.message_type
      })) || [];

      setAllMessages(formattedMessages);
    } catch (error) {
      // Silent error handling
    }
  };

  const fetchChats = async () => {
    if (!userCollegeCode || !user) return;

    try {
      // Use user data from localStorage (already available from login)
      const userData = user;


      // Fetch chats where user is a participant
      const { data: chatMembers, error: membersError } = await supabase
        .from('chat_members')
        .select('group_id')
        .eq('user_id', userData.id);


      if (membersError) {
        return;
      }

      const chatIds = chatMembers?.map(member => member.group_id) || [];

      if (chatIds.length === 0) {
        setChats([]);
        return;
      }


      // Fetch chat details
      const { data: chatsData, error: chatsError } = await supabase
        .from('chat_groups')
        .select('*')
        .in('id', chatIds)
        .eq('college_code', userCollegeCode)
        .order('updated_at', { ascending: false });


      if (chatsError) {
        return;
      }

      // Fetch participants for each chat
      const chatsWithParticipants: Chat[] = await Promise.all(
        (chatsData || []).map(async (chat) => {
          const { data: participants } = await supabase
            .from('chat_members')
            .select('*')
            .eq('group_id', chat.id);

          const chatParticipants: ChatParticipant[] = participants?.map((p: any) => ({
            id: p.user_id,
            name: p.user_name || p.user_email,
            email: p.user_email,
            role: p.user_role,
            is_online: false
          })) || [];

        // Calculate real-time unread count
        const unreadCount = getUnreadCount(chat.id, allMessages);

          // Get last message
          const { data: lastMessageData } = await supabase
            .from('chat_messages')
            .select('content, created_at')
            .eq('group_id', chat.id)
            .order('created_at', { ascending: false })
            .limit(1)
            .single();

          return {
            id: chat.id,
            name: chat.name,
            type: chatParticipants.length > 2 ? 'group' : 'direct',
            created_by: chat.created_by,
            college_code: chat.college_code,
            created_at: chat.created_at,
            last_message: lastMessageData?.content || '',
            last_message_time: lastMessageData?.created_at || chat.updated_at,
            unread_count: unreadCount,
            participants: chatParticipants
          };
        })
      );

      setChats(chatsWithParticipants);
    } catch (error) {
      // Silent error handling
    }
  };

  const fetchMessages = async (chatId: string) => {
    try {
      
      const { data: messagesData, error } = await supabase
        .from('chat_messages')
        .select('*')
        .eq('group_id', chatId)
        .order('created_at', { ascending: true });

      if (error) {
        return;
      }

      const formattedMessages: Message[] = messagesData?.map(msg => ({
        id: msg.id,
        sender_id: msg.sender_id,
        sender_name: msg.sender_name || 'Unknown',
        sender_role: msg.sender_role || 'student',
        content: msg.content,
        created_at: msg.created_at,
        chat_id: msg.group_id,
        is_group_message: msg.is_group_message,
        message_type: msg.message_type
      })) || [];

      
      // Only update if messages have changed to avoid unnecessary re-renders
      setMessages(prevMessages => {
        if (prevMessages.length !== formattedMessages.length) {
          return formattedMessages;
        }
        
        // Check if any message content has changed
        const hasChanges = formattedMessages.some((newMsg, index) => {
          const oldMsg = prevMessages[index];
          return !oldMsg || oldMsg.id !== newMsg.id || oldMsg.content !== newMsg.content;
        });
        
        if (hasChanges) {
          return formattedMessages;
        }
        
        return prevMessages;
      });

      // Update all messages for unread count calculation
      setAllMessages(prev => {
        const otherChatMessages = prev.filter(msg => msg.chat_id !== chatId);
        return [...otherChatMessages, ...formattedMessages];
      });
    } catch (error) {
      // Silent error handling
    }
  };

  const subscribeToMessages = (chatId: string) => {
    
    const subscription = supabase
      .channel(`chat:${chatId}`)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'chat_messages',
          filter: `group_id=eq.${chatId}`
        },
        (payload) => {
          const newMessage = payload.new;
          
          const formattedMessage = {
            id: newMessage.id,
            sender_id: newMessage.sender_id,
            sender_name: newMessage.sender_name || 'Unknown',
            sender_role: newMessage.sender_role || 'student',
            content: newMessage.content,
            created_at: newMessage.created_at,
            chat_id: newMessage.group_id,
            is_group_message: newMessage.is_group_message,
            message_type: newMessage.message_type
          };
          
          setMessages(prev => {
            // Check if message already exists to avoid duplicates
            const exists = prev.some(msg => msg.id === formattedMessage.id);
            if (exists) {
              return prev;
            }
            return [...prev, formattedMessage];
          });

          // Update all messages for unread count calculation
          setAllMessages(prev => {
            const exists = prev.some(msg => msg.id === formattedMessage.id);
            if (exists) {
              return prev;
            }
            return [...prev, formattedMessage];
          });
        }
      )
      .subscribe((status) => {
        // Subscription status handled silently
      });

    return () => {
      subscription.unsubscribe();
    };
  };

  const sendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMessage.trim() || !selectedChat || !user) return;


    try {
      // Use user data from localStorage (already available from login)
      const userData = user;

      const messageData = {
        sender_id: userData.id,
        sender_name: userData.full_name || userData.email,
        sender_role: userData.user_role,
        content: newMessage.trim(),
        group_id: selectedChat.id,
        is_group_message: selectedChat.type === 'group',
        message_type: 'text'
      };


      const { data, error } = await supabase
        .from('chat_messages')
        .insert(messageData)
        .select()
        .single();

      if (error) {
        alert(`Error sending message: ${error.message}`);
        return;
      }

      setNewMessage('');
    } catch (error) {
      alert(`Error sending message: ${error}`);
    }
  };

  const deleteMessage = async (messageId: string) => {
    if (!user) return;

    try {
      // Confirm deletion
      if (!confirm('Are you sure you want to delete this message?')) {
        return;
      }

      const { error } = await supabase
        .from('chat_messages')
        .delete()
        .eq('id', messageId)
        .eq('sender_id', user.id); // Only allow deleting own messages

      if (error) {
        alert(`Error deleting message: ${error.message}`);
        return;
      }

      // Update local state
      setMessages(prev => prev.filter(msg => msg.id !== messageId));
      setAllMessages(prev => prev.filter(msg => msg.id !== messageId));
    } catch (error) {
      alert(`Error deleting message: ${error}`);
    }
  };

  const createGroup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newGroupName.trim() || selectedMembers.length === 0) return;

    setIsLoading(true);
    try {
      // Use user data from localStorage (already available from login)
      const userData = user;
      
      if (!userData) {
        return;
      }

      // Create group
      const { data: groupData, error: groupError } = await supabase
        .from('chat_groups')
        .insert({
          name: newGroupName.trim(),
          description: newGroupDescription.trim(),
          created_by: userData.id,
          college_code: userCollegeCode
        })
        .select()
        .single();

      if (groupError) {
        return;
      }

      // Add members to group
      const membersToAdd = [
        { 
          user_id: userData.id, 
          group_id: groupData.id,
          user_email: userData.email,
          user_name: userData.full_name || userData.email,
          user_role: userData.user_role
        },
        ...selectedMembers.map(memberId => {
          const memberData = availableMembers.find(m => m.id === memberId);
          return {
            user_id: memberId,
            group_id: groupData.id,
            user_email: memberData?.email || '',
            user_name: memberData?.name || memberData?.email || '',
            user_role: memberData?.role || ''
          };
        })
      ];

      const { error: membersError } = await supabase
        .from('chat_members')
        .insert(membersToAdd);

      if (membersError) {
        return;
      }

      // Reset form
      setNewGroupName('');
      setNewGroupDescription('');
      setSelectedMembers([]);
      setShowGroupCreator(false);

      // Refresh chats
      fetchChats();
      setIsMobileChatOpen(true);
    } catch (error) {
      // Silent error handling
    } finally {
      setIsLoading(false);
    }
  };


  const startDirectChat = async (memberId: number) => {
    try {
      if (!user || !userCollegeCode) {
        alert('User or college code not available. Please try logging in again.');
        return;
      }

      // Use user data from localStorage (already available from login)
      const userData = user;

      // Check if direct chat already exists between these two users
      const { data: existingChats, error: checkError } = await supabase
        .from('chat_groups')
        .select(`
          id,
          name,
          created_by,
          college_code,
          created_at,
          updated_at
        `)
        .eq('college_code', userCollegeCode)
        .eq('name', 'Direct Message');


      if (checkError) {
        
        // Check if it's an RLS/permission error
        if (checkError.code === '42501' || checkError.message.includes('permission') || checkError.message.includes('policy')) {
          alert('RLS (Row Level Security) is blocking access. Please run the setup-chat-database-no-rls.sql script in your Supabase SQL editor to disable RLS for chat tables.');
          return;
        }
        
        alert(`Database error: ${checkError.message}`);
        return;
      }


      // Find existing direct chat between these two users
      let existingChat = null;
      if (existingChats && existingChats.length > 0) {
        for (const chat of existingChats) {
          const { data: members } = await supabase
            .from('chat_members')
            .select('user_id')
            .eq('group_id', chat.id);
          
          const memberIds = members?.map(m => m.user_id) || [];
          
          if (memberIds.includes(userData.id) && memberIds.includes(memberId) && memberIds.length === 2) {
            existingChat = chat;
            break;
          }
        }
      } else {
      }

      if (existingChat) {
        // Use existing chat - fetch its details and messages
        const { data: chatData, error: chatError } = await supabase
          .from('chat_groups')
          .select('*')
          .eq('id', existingChat.id)
          .single();

        if (chatError) {
          return;
        }


        // Get participants for this chat
        const { data: participants } = await supabase
          .from('chat_members')
          .select('*')
          .eq('group_id', existingChat.id);

        const chatParticipants: ChatParticipant[] = participants?.map((p: any) => ({
          id: p.user_id,
          name: p.user_name || p.user_email,
          email: p.user_email,
          role: p.user_role,
          is_online: false
        })) || [];

        const chat: Chat = {
          id: chatData.id,
          name: chatParticipants.find(p => p.id !== userData.id)?.name || 'Direct Message',
          type: 'direct',
          created_by: chatData.created_by,
          college_code: chatData.college_code,
          created_at: chatData.created_at,
          last_message: '',
          last_message_time: chatData.updated_at,
          participants: chatParticipants
        };

        setSelectedChat(chat);
        await fetchMessages(chat.id);
        return;
      }

      // Create new direct chat
      const { data: newChatData, error: createError } = await supabase
        .from('chat_groups')
        .insert({
          name: 'Direct Message',
          description: 'Direct message between two users',
          created_by: userData.id,
          college_code: userCollegeCode
        })
        .select()
        .single();

      if (createError) {
        alert(`Error creating chat: ${createError.message}`);
        return;
      }


      // Add both users to the chat
      
      // Find the member data to get their details
      const memberData = availableMembers.find(m => m.id === memberId);
      if (!memberData) {
        alert('Member data not found. Please try again.');
        return;
      }
      
      const membersToAdd = [
        { 
          user_id: userData.id, 
          group_id: newChatData.id,
          user_email: userData.email,
          user_name: userData.full_name || userData.email,
          user_role: userData.user_role
        },
        { 
          user_id: memberId, 
          group_id: newChatData.id,
          user_email: memberData.email,
          user_name: memberData.name || memberData.email,
          user_role: memberData.role
        }
      ];
      

      const { error: membersError } = await supabase
        .from('chat_members')
        .insert(membersToAdd);

      if (membersError) {
        alert(`Error adding members: ${membersError.message}`);
        return;
      }


      // Get participants for this new chat
      const { data: participants } = await supabase
        .from('chat_members')
        .select('*')
        .eq('group_id', newChatData.id);


      const chatParticipants: ChatParticipant[] = participants?.map((p: any) => ({
        id: p.user_id,
        name: p.user_name || p.user_email,
        email: p.user_email,
        role: p.user_role,
        is_online: false
      })) || [];


      const chat: Chat = {
        id: newChatData.id,
        name: chatParticipants.find(p => p.id !== userData.id)?.name || 'Direct Message',
        type: 'direct',
        created_by: newChatData.created_by,
        college_code: newChatData.college_code,
        created_at: newChatData.created_at,
        last_message: '',
        last_message_time: newChatData.updated_at,
        participants: chatParticipants
      };

      
      setSelectedChat(chat);
      setChats(prev => [...prev, chat]);
      
      
    } catch (error) {
      alert(`Error starting chat: ${error}`);
    }
  };

  const formatTime = (timestamp: string) => {
    const date = new Date(timestamp);
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  const formatDate = (timestamp: string) => {
    const date = new Date(timestamp);
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);

    if (date.toDateString() === today.toDateString()) {
      return 'Today';
    } else if (date.toDateString() === yesterday.toDateString()) {
      return 'Yesterday';
    } else {
      return date.toLocaleDateString();
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Please log in to access the community</h2>
          <a href="/auth?role=student" className="text-blue-600 hover:text-blue-800">Go to Login</a>
        </div>
      </div>
    );
  }

  if (!userCollegeCode) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">No college assigned</h2>
          <p className="text-gray-600">Please contact your administrator to assign you to a college.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white">
      <Header />
      
      <div className="pt-20 pb-4 bg-white">
        <div className="max-w-8xl mx-auto px-2 sm:px-4 lg:px-6">
          <div className="bg-white rounded-lg shadow-lg h-[calc(100vh-10rem)] flex flex-col lg:flex-row">
            {/* Sidebar - Mobile: Full width, Desktop: 1/3 width */}
            <div className={`${isMobileChatOpen ? 'hidden lg:flex' : 'flex'} w-full lg:w-1/3 border-r border-gray-200 flex-col relative`}>
              {/* Header */}
              <div className="p-4 border-b border-gray-200">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <h2 className="text-xl font-semibold text-gray-900">College Chat</h2>
                    {chats.reduce((total, chat) => total + (chat.unread_count || 0), 0) > 0 && (
                      <span className="bg-red-500 text-white text-xs rounded-full px-2 py-1 min-w-[20px] h-5 flex items-center justify-center">
                        {chats.reduce((total, chat) => total + (chat.unread_count || 0), 0)}
                      </span>
                    )}
                  </div>
                  {(userRole === 'admin' || userRole === 'teacher') && (
                    <button
                      onClick={() => setShowGroupCreator(true)}
                      className="bg-blue-600 text-white px-3 py-2 rounded-lg text-sm hover:bg-blue-700 transition-colors"
                    >
                      New Group
                    </button>
                  )}
                </div>
                <p className="text-sm text-gray-500 mt-1">
                  {userCollegeCode} - {userRole === 'student' ? 'Students Table' : 'Teachers/Admin Table'}
                </p>
                <p className="text-xs text-gray-400 mt-1">
                  Chat within your college table only
                </p>
              </div>

              {/* Chat List */}
              <div className="flex-1 overflow-y-auto">

                {/* Existing Chats */}
                {chats.length === 0 ? (
                  <div className="p-4 text-center text-gray-500">
                    <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-3">
                      <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                      </svg>
                    </div>
                    <p className="font-medium">No active conversations</p>
                    <p className="text-sm mt-1">Start a direct chat using the members list above</p>
                    {(userRole === 'admin' || userRole === 'teacher') && (
                      <p className="text-sm mt-2 text-blue-600">Or create a group to chat with multiple members</p>
                    )}
                  </div>
                ) : (
                  <div className="space-y-1">
                    {chats.map((chat) => (
                      <button
                        key={chat.id}
                        onClick={() => {
                          setSelectedChat(chat);
                          setIsMobileChatOpen(true);
                        }}
                        className={`w-full p-4 text-left hover:bg-gray-50 transition-colors ${
                          selectedChat?.id === chat.id ? 'bg-blue-50 border-r-2 border-blue-600' : ''
                        }`}
                      >
                        <div className="flex items-center space-x-3">
                          <div className={`w-10 h-10 rounded-full flex items-center justify-center text-white font-medium ${
                            chat.type === 'direct' ? 'bg-green-600' : 'bg-blue-600'
                          }`}>
                            {chat.type === 'direct' 
                              ? chat.participants.find(p => p.id !== user?.id)?.name.charAt(0).toUpperCase() || 'U'
                              : chat.name.charAt(0).toUpperCase()
                            }
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center justify-between">
                              <p className="text-sm font-medium text-gray-900 truncate">
                                {chat.type === 'direct' 
                                  ? chat.participants.find(p => p.id !== user?.id)?.name || 'Direct Message'
                                  : chat.name
                                }
                              </p>
                              {chat.unread_count && chat.unread_count > 0 && (
                                <span className="bg-red-500 text-white text-xs rounded-full px-2 py-1 min-w-[20px] h-5 flex items-center justify-center">
                                  {chat.unread_count > 99 ? '99+' : chat.unread_count}
                                </span>
                              )}
                            </div>
                            <div className="flex items-center justify-between mt-1">
                              <p className="text-xs text-gray-500 truncate flex-1">
                                {chat.last_message || (chat.type === 'direct' ? 'Direct message' : `${chat.participants.length} members`)}
                              </p>
                              {chat.last_message_time && (
                                <div className="text-xs text-gray-400 ml-2">
                                  {formatTime(chat.last_message_time)}
                                </div>
                              )}
                            </div>
                          </div>
                        </div>
                      </button>
                    ))}
                  </div>
                )}
              </div>
              
              {/* Floating Add Button */}
              <button
                onClick={() => setShowMemberDialog(true)}
                className="fixed bottom-4 left-4 w-14 h-14 bg-blue-600 hover:bg-blue-700 text-white rounded-full shadow-lg flex items-center justify-center transition-colors z-20"
                title="Add new chat"
              >
                <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                </svg>
              </button>
            </div>

            {/* Chat Area - Mobile: Hidden when sidebar is open, Desktop: Always visible */}
            <div className={`${isMobileChatOpen ? 'flex' : 'hidden lg:flex'} flex-1 flex-col bg-white`}>
              {selectedChat ? (
                <>
                  {/* Chat Header */}
                  <div className="p-4 border-b border-gray-200 bg-white">
                    <div className="flex items-center justify-between">
                      {/* Mobile Back Button */}
                      <button
                        onClick={() => setIsMobileChatOpen(false)}
                        className="lg:hidden p-2 text-gray-400 hover:text-gray-600 transition-colors mr-2"
                      >
                        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                        </svg>
                      </button>
                      <div className="flex items-center space-x-3">
                        <div className={`w-10 h-10 rounded-full flex items-center justify-center text-white font-medium ${
                          selectedChat.type === 'direct' ? 'bg-green-600' : 'bg-blue-600'
                        }`}>
                          {selectedChat.type === 'direct' 
                            ? selectedChat.participants.find(p => p.id !== user?.id)?.name.charAt(0).toUpperCase() || 'U'
                            : selectedChat.name.charAt(0).toUpperCase()
                          }
                        </div>
                        <div>
                          <h3 className="text-lg font-medium text-gray-900">
                            {selectedChat.type === 'direct' 
                              ? selectedChat.participants.find(p => p.id !== user?.id)?.name || 'Direct Message'
                              : selectedChat.name
                            }
                          </h3>
                          <p className="text-sm text-gray-500">
                            {selectedChat.type === 'direct' 
                              ? selectedChat.participants.find(p => p.id !== user?.id)?.role || 'Member'
                              : `${selectedChat.participants.length} members`
                            }
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center space-x-2">
                        <button 
                          onClick={() => {
                            if (selectedChat) fetchMessages(selectedChat.id);
                          }}
                          className="p-2 text-gray-400 hover:text-gray-600 transition-colors"
                          title="Refresh messages"
                        >
                          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                          </svg>
                        </button>
                        {selectedChat.type === 'group' && (
                          <button className="p-2 text-gray-400 hover:text-gray-600 transition-colors">
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 5v.01M12 12v.01M12 19v.01M12 6a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2z" />
                            </svg>
                          </button>
                        )}
                        <button className="p-2 text-gray-400 hover:text-gray-600 transition-colors">
                          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                          </svg>
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Messages */}
                  <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-white">
                    {messages.map((message, index) => {
                      const isOwn = message.sender_id === user?.id;
                      const showAvatar = index === 0 || messages[index - 1]?.sender_id !== message.sender_id;
                      const showDate = index === 0 || formatDate(messages[index - 1]?.created_at) !== formatDate(message.created_at);

                      return (
                        <div key={message.id}>
                          {showDate && (
                            <div className="text-center text-xs text-gray-500 py-2">
                              {formatDate(message.created_at)}
                            </div>
                          )}
                          <div className={`flex ${isOwn ? 'justify-end' : 'justify-start'} ${showAvatar ? 'mt-4' : 'mt-1'}`}>
                            <div className={`flex max-w-xs lg:max-w-md ${isOwn ? 'flex-row-reverse' : 'flex-row'}`}>
                              {showAvatar && !isOwn && (
                                <div className="w-8 h-8 bg-gray-400 rounded-full flex items-center justify-center text-white text-xs font-medium mr-2">
                                  {message.sender_name.charAt(0).toUpperCase()}
                                </div>
                              )}
                              <div className={`flex flex-col ${isOwn ? 'items-end' : 'items-start'}`}>
                                {showAvatar && !isOwn && (
                                  <div className="text-xs text-gray-500 mb-1">
                                    {message.sender_name} • {message.sender_role}
                                  </div>
                                )}
                                <div className={`flex items-center ${isOwn ? 'flex-row-reverse' : 'flex-row'}`}>
                                  <div
                                    className={`px-4 py-2 rounded-lg ${
                                      isOwn
                                        ? 'bg-blue-600 text-white'
                                        : 'bg-gray-200 text-gray-900'
                                    }`}
                                  >
                                    <p className="text-sm">{message.content}</p>
                                  </div>
                                  {isOwn && (
                                    <button
                                      onClick={() => deleteMessage(message.id)}
                                      className="ml-2 p-1 hover:bg-gray-100 rounded-full transition-colors duration-200"
                                      title="Delete message"
                                    >
                                      <svg className="w-4 h-4 text-gray-500 hover:text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                      </svg>
                                    </button>
                                  )}
                                </div>
                                <div className="text-xs text-gray-400 mt-1">
                                  {formatTime(message.created_at)}
                                </div>
                              </div>
                              {showAvatar && isOwn && (
                                <div className="w-8 h-8 bg-blue-600 rounded-full flex items-center justify-center text-white text-xs font-medium ml-2">
                                  {message.sender_name.charAt(0).toUpperCase()}
                                </div>
                              )}
                            </div>
                          </div>
                        </div>
                      );
                    })}
                    <div ref={messagesEndRef} />
                  </div>

                  {/* Message Input */}
                  <div className="p-4 border-t border-gray-200 bg-white">
                    <form onSubmit={sendMessage} className="flex space-x-4">
                      <input
                        type="text"
                        value={newMessage}
                        onChange={(e) => setNewMessage(e.target.value)}
                        placeholder="Type a message..."
                        className="flex-1 border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent text-black"
                      />
                      <button
                        type="submit"
                        disabled={!newMessage.trim()}
                        className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                      >
                        Send
                      </button>
                    </form>
                  </div>
                </>
              ) : (
                <div className="flex-1 flex items-center justify-center text-gray-500">
                  <div className="text-center">
                    <div className="w-16 h-16 bg-gray-200 rounded-full flex items-center justify-center mx-auto mb-4">
                      <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                      </svg>
                    </div>
                    <h3 className="text-lg font-medium mb-2">Select a chat to start messaging</h3>
                    <p className="text-sm">Choose from your existing conversations or create a new group</p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Group Creator Modal */}
      {showGroupCreator && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-md mx-4">
            <h3 className="text-lg font-semibold mb-2">Create New Group</h3>
            <p className="text-sm text-gray-500 mb-4">
              Create a group for {userCollegeCode} college members only
            </p>
            <form onSubmit={createGroup} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Group Name</label>
                <input
                  type="text"
                  value={newGroupName}
                  onChange={(e) => setNewGroupName(e.target.value)}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Enter group name"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Description (Optional)</label>
                <textarea
                  value={newGroupDescription}
                  onChange={(e) => setNewGroupDescription(e.target.value)}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Enter group description"
                  rows={3}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Add Members ({availableMembers.length} available)
                </label>
                <div className="space-y-2 max-h-40 overflow-y-auto border border-gray-200 rounded-lg p-2">
                  {availableMembers.map((member) => (
                    <label key={member.id} className="flex items-center space-x-2 hover:bg-gray-50 p-1 rounded">
                      <input
                        type="checkbox"
                        checked={selectedMembers.includes(member.id)}
                        onChange={(e) => {
                          if (e.target.checked) {
                            setSelectedMembers([...selectedMembers, member.id]);
                          } else {
                            setSelectedMembers(selectedMembers.filter(id => id !== member.id));
                          }
                        }}
                        className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                      />
                      <div className="flex items-center space-x-2">
                        <div className={`w-6 h-6 rounded-full flex items-center justify-center text-white text-xs font-medium ${
                          member.role === 'admin' ? 'bg-red-500' : 
                          member.role === 'teacher' ? 'bg-blue-500' : 'bg-green-500'
                        }`}>
                          {member.name.charAt(0).toUpperCase()}
                        </div>
                        <span className="text-sm">
                          {member.name} ({member.role})
                        </span>
                      </div>
                    </label>
                  ))}
                </div>
              </div>
              <div className="flex space-x-3 pt-4">
                <button
                  type="button"
                  onClick={() => setShowGroupCreator(false)}
                  className="flex-1 px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isLoading || !newGroupName.trim() || selectedMembers.length === 0}
                  className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  {isLoading ? 'Creating...' : 'Create Group'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Member Selection Dialog */}
      {showMemberDialog && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-xl max-w-md w-full mx-4 max-h-[80vh] flex flex-col">
            <div className="p-4 border-b border-gray-200">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold text-gray-900">Start New Chat</h3>
                <button
                  onClick={() => setShowMemberDialog(false)}
                  className="text-gray-400 hover:text-gray-600 transition-colors"
                >
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
              <p className="text-sm text-gray-500 mt-1">
                {userRole === 'student' 
                  ? `Chat with fellow members from ${userCollegeCode} table`
                  : `Chat with members from ${userCollegeCode} college table`
                }
              </p>
            </div>

            <div className="flex-1 overflow-y-auto p-4">
              {availableMembers.length > 0 ? (
                <div className="space-y-2">
                  {availableMembers.map((member) => (
                    <button
                      key={member.id}
                      onClick={() => {
                        startDirectChat(member.id);
                        setShowMemberDialog(false);
                        setIsMobileChatOpen(true);
                      }}
                      className="w-full p-3 text-left hover:bg-gray-50 rounded-lg transition-colors border border-gray-100"
                    >
                      <div className="flex items-center space-x-3">
                        <div className={`w-10 h-10 rounded-full flex items-center justify-center text-white text-sm font-medium ${
                          member.role === 'admin' ? 'bg-red-500' : 
                          member.role === 'teacher' ? 'bg-blue-500' : 'bg-green-500'
                        }`}>
                          {member.name.charAt(0).toUpperCase()}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium text-gray-900 truncate">{member.name}</p>
                          <p className="text-xs text-gray-500 truncate capitalize">{member.role}</p>
                        </div>
                        <div className="text-xs text-blue-600 font-medium">
                          Chat
                        </div>
                      </div>
                    </button>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8">
                  <div className="w-16 h-16 bg-yellow-100 rounded-full flex items-center justify-center mx-auto mb-4">
                    <svg className="w-8 h-8 text-yellow-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
                    </svg>
                  </div>
                  <p className="text-gray-500 font-medium">No members available</p>
                  <p className="text-sm text-gray-400 mt-1">
                    No other members found in your college
                  </p>
                  <button
                    onClick={() => fetchAvailableMembers()}
                    className="mt-4 text-sm bg-blue-100 text-blue-700 px-4 py-2 rounded-full hover:bg-blue-200 transition-colors"
                  >
                    Refresh
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

    </div>
  );
};

export default ChatPage;