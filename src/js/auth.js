/**
 * Handle admin login with username and password (Direct login - No OTP)
 */
async function adminLogin(username, password) {
    try {
        const response = await fetch(`${BASE_URL}/admin/login/password`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                username: username,
                password: password
            })
        });

        const data = await response.json();

        if (response.ok && data.status === 'success') {
            // Save final access token directly
            setAuthToken(data.access_token);
            
            console.log('✅ Login successful');
            
            return {
                success: true,
                message: data.message || 'Login successful',
                admin: data.admin
            };
        } else {
            throw new Error(data.detail || 'Login failed');
        }
    } catch (error) {
        console.error('❌ Login error:', error);
        return {
            success: false,
            message: error.message || 'Login failed'
        };
    }
}

/**
 * Request forgot password OTP
 */
async function forgotPasswordRequest(email) {
    try {
        const response = await fetch(`${BASE_URL}/admin/forgot-password`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ email: email })
        });

        const data = await response.json();

        if (response.ok && data.status === 'success') {
            // Save temporary reset token
            sessionStorage.setItem('reset_token', data.reset_token);
            sessionStorage.setItem('reset_email_mask', data.email_mask);
            
            console.log('✅ Password reset OTP sent');
            
            return {
                success: true,
                message: data.message,
                email_mask: data.email_mask
            };
        } else {
            throw new Error(data.detail || 'Failed to send reset code');
        }
    } catch (error) {
        console.error('❌ Forgot password error:', error);
        return {
            success: false,
            message: error.message || 'Failed to send reset code'
        };
    }
}

/**
 * Reset password with OTP
 */
async function resetPasswordWithOTP(otp, newPassword) {
    try {
        const reset_token = sessionStorage.getItem('reset_token');
        
        if (!reset_token) {
            throw new Error('Session expired. Please request password reset again.');
        }

        const response = await fetch(`${BASE_URL}/admin/reset-password`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${reset_token}`
            },
            body: JSON.stringify({ 
                otp: otp,
                new_password: newPassword
            })
        });

        const data = await response.json();

        if (response.ok && data.status === 'success') {
            // Clear reset token
            sessionStorage.removeItem('reset_token');
            sessionStorage.removeItem('reset_email_mask');
            
            console.log('✅ Password reset successful');
            
            return {
                success: true,
                message: data.message
            };
        } else {
            throw new Error(data.detail || 'Password reset failed');
        }
    } catch (error) {
        console.error('❌ Password reset error:', error);
        return {
            success: false,
            message: error.message || 'Password reset failed'
        };
    }
}

/**
 * Request OTP for password change (logged-in users)
 */
async function requestChangePasswordOTP() {
    try {
        return await apiRequest('/admin/change-password/request-otp', {
            method: 'POST'
        }, true);
    } catch (error) {
        console.error('❌ Error requesting password change OTP:', error);
        return {
            success: false,
            message: error.message || 'Failed to request OTP'
        };
    }
}

/**
 * Change password with OTP (logged-in users)
 */
async function changePasswordWithOTP(currentPassword, otp, newPassword) {
    try {
        return await apiRequest('/admin/change-password', {
            method: 'POST',
            body: JSON.stringify({
                current_password: currentPassword,
                otp: otp,
                new_password: newPassword
            })
        }, true);
    } catch (error) {
        console.error('❌ Error changing password:', error);
        return {
            success: false,
            message: error.message || 'Password change failed'
        };
    }
}

/**
 * Get current admin profile
 */
async function getAdminProfile() {
    try {
        return await apiRequest('/admin/me', {
            method: 'GET'
        }, true);
    } catch (error) {
        console.error('❌ Error getting admin profile:', error);
        // If unauthorized, clear token and redirect
        if (error.message === 'Not authenticated' || error.message === 'Unauthorized') {
            clearAuthToken();
            window.location.href = './login.html';
        }
        return null;
    }
}

/**
 * Logout admin
 */
function adminLogout() {
    clearAuthToken();
    sessionStorage.clear();
    console.log('✅ Logged out successfully');
    window.location.href = './login.html';
}