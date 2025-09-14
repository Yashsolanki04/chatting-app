import React, { useState, useRef } from 'react';
import {
  Container,
  Box,
  Typography,
  Paper,
  Avatar,
  Button,
  TextField,
  Divider,
  IconButton,
  Alert,
  CircularProgress
} from '@mui/material';
import { Edit, PhotoCamera } from '@mui/icons-material';
import { useAuthStore } from '../store/authStore';

const Profile = () => {
  const { user, updateProfile, loading, error } = useAuthStore(state => ({
    user: state.user,
    updateProfile: state.updateProfile,
    loading: state.loading,
    error: state.error
  }));
  
  const [editMode, setEditMode] = useState(false);
  const [formData, setFormData] = useState({
    name: user?.name || '',
    email: user?.email || '',
    bio: user?.bio || '',
    phone: user?.phone || ''
  });
  const [profileImage, setProfileImage] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(user?.profilePicture || '');
  const [success, setSuccess] = useState('');
  const [formError, setFormError] = useState('');
  
  const fileInputRef = useRef(null);
  
  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };
  
  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setProfileImage(file);
      
      // Create preview URL
      const reader = new FileReader();
      reader.onloadend = () => {
        setPreviewUrl(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };
  
  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError('');
    setSuccess('');
    
    try {
      const formDataToSend = new FormData();
      formDataToSend.append('name', formData.name);
      formDataToSend.append('bio', formData.bio);
      formDataToSend.append('phone', formData.phone);
      
      if (profileImage) {
        formDataToSend.append('profilePicture', profileImage);
      }
      
      await updateProfile(formDataToSend);
      setSuccess('Profile updated successfully');
      setEditMode(false);
    } catch (err) {
      setFormError(error || 'Failed to update profile');
    }
  };
  
  return (
    <Container maxWidth="md" sx={{ py: 4 }}>
      <Typography variant="h4" component="h1" gutterBottom>
        My Profile
      </Typography>
      
      {formError && (
        <Alert severity="error" sx={{ mb: 3 }}>
          {formError}
        </Alert>
      )}
      
      {success && (
        <Alert severity="success" sx={{ mb: 3 }}>
          {success}
        </Alert>
      )}
      
      <Paper elevation={3} sx={{ p: 4, borderRadius: 2 }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
          <Typography variant="h5" component="h2">
            Personal Information
          </Typography>
          
          {!editMode && (
            <Button
              startIcon={<Edit />}
              variant="outlined"
              onClick={() => setEditMode(true)}
            >
              Edit Profile
            </Button>
          )}
        </Box>
        
        <Box component="form" onSubmit={handleSubmit}>
          <Box sx={{ display: 'flex', flexDirection: { xs: 'column', md: 'row' }, mb: 4 }}>
            <Box
              sx={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                mr: { md: 4 },
                mb: { xs: 3, md: 0 }
              }}
            >
              <Avatar
                src={previewUrl}
                alt={user?.name}
                sx={{ width: 120, height: 120, mb: 2 }}
              />
              
              {editMode && (
                <>
                  <input
                    accept="image/*"
                    type="file"
                    id="profile-image-upload"
                    onChange={handleImageChange}
                    style={{ display: 'none' }}
                    ref={fileInputRef}
                  />
                  <label htmlFor="profile-image-upload">
                    <Button
                      variant="outlined"
                      component="span"
                      startIcon={<PhotoCamera />}
                      size="small"
                      onClick={() => fileInputRef.current.click()}
                    >
                      Change Photo
                    </Button>
                  </label>
                </>
              )}
            </Box>
            
            <Box sx={{ flexGrow: 1 }}>
              <TextField
                margin="normal"
                fullWidth
                label="Full Name"
                name="name"
                value={formData.name}
                onChange={handleChange}
                disabled={!editMode || loading}
                required
              />
              
              <TextField
                margin="normal"
                fullWidth
                label="Email Address"
                name="email"
                value={formData.email}
                disabled={true} // Email cannot be changed
              />
              
              <TextField
                margin="normal"
                fullWidth
                label="Phone Number"
                name="phone"
                value={formData.phone}
                onChange={handleChange}
                disabled={!editMode || loading}
              />
              
              <TextField
                margin="normal"
                fullWidth
                label="Bio"
                name="bio"
                value={formData.bio}
                onChange={handleChange}
                disabled={!editMode || loading}
                multiline
                rows={3}
                placeholder="Tell us about yourself"
              />
            </Box>
          </Box>
          
          {editMode && (
            <Box sx={{ display: 'flex', justifyContent: 'flex-end', mt: 2 }}>
              <Button
                variant="outlined"
                color="secondary"
                onClick={() => {
                  setEditMode(false);
                  setFormData({
                    name: user?.name || '',
                    email: user?.email || '',
                    bio: user?.bio || '',
                    phone: user?.phone || ''
                  });
                  setPreviewUrl(user?.profilePicture || '');
                  setProfileImage(null);
                }}
                sx={{ mr: 2 }}
                disabled={loading}
              >
                Cancel
              </Button>
              
              <Button
                type="submit"
                variant="contained"
                color="primary"
                disabled={loading}
              >
                {loading ? <CircularProgress size={24} /> : 'Save Changes'}
              </Button>
            </Box>
          )}
        </Box>
        
        <Divider sx={{ my: 4 }} />
        
        <Box>
          <Typography variant="h6" gutterBottom>
            Account Information
          </Typography>
          
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
            <Typography variant="body1">
              Account Created
            </Typography>
            <Typography variant="body2" color="text.secondary">
              {user?.createdAt ? new Date(user.createdAt).toLocaleDateString() : 'N/A'}
            </Typography>
          </Box>
          
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
            <Typography variant="body1">
              Last Login
            </Typography>
            <Typography variant="body2" color="text.secondary">
              {user?.lastActive ? new Date(user.lastActive).toLocaleString() : 'N/A'}
            </Typography>
          </Box>
        </Box>
      </Paper>
    </Container>
  );
};

export default Profile;