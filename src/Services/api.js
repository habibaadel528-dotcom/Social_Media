import axios from "axios";

const baseUrl = "https://route-posts.routemisr.com/";

class ApiServices {

  async signIn(loginData) {
    const { data } = await axios.post(`${baseUrl}users/signin`, loginData);
    return data;
  }

  async signUp(registerData) {
    const { data } = await axios.post(`${baseUrl}users/signup`, registerData);
    return data;
  }

  async changePassword(passwordData, token) {
    const { data } = await axios.patch(`${baseUrl}users/change-password`, passwordData, {
      headers: { token }
    });
    return data;
  }

  async getPosts(token) {
    const { data } = await axios.get(`${baseUrl}posts`, {
      headers: { token }
    });
    return data;
  }

  async getPostDetails(postId, token) {
    const { data } = await axios.get(`${baseUrl}posts/${postId}`, {
      headers: { token }
    });
    return data;
  }
  async getPostComments(postId, token, page = 1, limit = 10) {
    const { data } = await axios.get(
      `${baseUrl}posts/${postId}/comments?page=${page}&limit=${limit}`,
      {
        headers: { token }
      }
    );
    return data;
  }

  async createPost(postData, token) {
    const { data } = await axios.post(`${baseUrl}posts`, postData, {
      headers: { token }
    });
    return data;
  }

  async updatePost(postId, postData, token) {
    const { data } = await axios.put(`${baseUrl}posts/${postId}`, postData, {
      headers: { token }
    });
    return data;
  }

  async deletePost(postId, token) {
    const { data } = await axios.delete(`${baseUrl}posts/${postId}`, {
      headers: { token }
    });
    return data;
  }

  async getUserPosts(userId, token) {
    const { data } = await axios.get(`${baseUrl}users/${userId}/posts`, {
      headers: { token }
    });
    return data;
  }

  async getUserSharedPosts(token) {
    const { data } = await axios.get(`${baseUrl}users/shared-posts`, {
      headers: { token }
    });
    return data;
  }

  async createComment(postId, content, token) {
    const { data } = await axios.post(`${baseUrl}posts/${postId}/comments`, { content }, {
      headers: { token }
    });
    return data;
  }

  async updateComment(postId, commentId, content, token) {
    const { data } = await axios.put(
      `${baseUrl}posts/${postId}/comments/${commentId}`,
      { content },
      { headers: { token } }
    );
    return data;
  }

  async deleteComment(postId, commentId, token) {
    const { data } = await axios.delete(
      `${baseUrl}posts/${postId}/comments/${commentId}`,
      { headers: { token } }
    );
    return data;
  }

  async getCommentReplies(postId, commentId, token, page = 1, limit = 10) {
    const { data } = await axios.get(
      `${baseUrl}posts/${postId}/comments/${commentId}/replies?page=${page}&limit=${limit}`,
      { headers: { token } }
    );
    return data;
  }

  async createReply(postId, commentId, content, token) {
    const { data } = await axios.post(
      `${baseUrl}posts/${postId}/comments/${commentId}/replies`,
      { content },
      { headers: { token } }
    );
    return data;
  }

  async sharePost(postId, token) {
    const { data } = await axios.post(`${baseUrl}posts/${postId}/share`, {}, {
      headers: { token }
    });
    return data;
  }

  async likePost(postId, token) {
    const { data } = await axios.put(`${baseUrl}posts/${postId}/like`, {}, {
      headers: { token }
    });
    return data;
  }

  async likeComment(postId, commentId, token) {
    
    try {
      const { data } = await axios.put(`${baseUrl}comments/${commentId}/like`, {}, {
        headers: { token }
      });
      return data;
    } catch (e) {
      
      const { data } = await axios.put(`${baseUrl}posts/${postId}/comments/${commentId}/like`, {}, {
        headers: { token }
      });
      return data;
    }
  }

  async uploadProfilePhoto(formData, token) {
    const { data } = await axios.put(`${baseUrl}users/upload-photo`, formData, {
      headers: {
        token,
        'Content-Type': 'multipart/form-data'
      }
    });
    return data;
  }

  async deleteSharedPost(shareId, token) {
    const { data } = await axios.delete(`${baseUrl}posts/${shareId}`, {
      headers: { token }
    });
    return data;
  }
}

export const apiServices = new ApiServices();