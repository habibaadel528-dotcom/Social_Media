import React, { useState, useRef, useContext } from 'react';
import { apiServices } from '../Services/api';
import { AuthContext } from '../context/authcontext';
import { Button, Avatar } from '@heroui/react';

export default function CreatePost({ userToken, onPostCreated }) {
    const { userData } = useContext(AuthContext);
    const [body, setBody] = useState('');
    const [image, setImage] = useState(null);
    const [imagePreview, setImagePreview] = useState(null);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState(null);

    const fileInputRef = useRef(null);

    const handleImageChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            setImage(file);
            setImagePreview(URL.createObjectURL(file));
        }
    };

    const clearImage = () => {
        setImage(null);
        setImagePreview(null);
        if (fileInputRef.current) {
            fileInputRef.current.value = '';
        }
    };

    const handleCreatePost = async (e) => {
        e.preventDefault();
        setError(null);

        if (!body.trim() && !image) {
            setError("Please add text or an image to create a post.");
            return;
        }

        setIsLoading(true);

        try {
            const formData = new FormData();
            if (body.trim()) formData.append('body', body);
            if (image) formData.append('image', image);

            await apiServices.createPost(formData, userToken);

            setBody('');
            clearImage();

            if (onPostCreated) {
                onPostCreated();
            }

        } catch (err) {
            setError(err.response?.data?.error || "Error creating post. Please try again.");
        } finally {
            setIsLoading(false);
        }
    };

    const avatarSrc = userData?.photo || `https://ui-avatars.com/api/?name=${userData?.name || 'User'}&background=1877F2&color=fff`;

    return (
        <div className="bg-white rounded-xl shadow-fb p-4 transition-all hover:shadow-fb-hover animate-fb-fade-in">
            <form onSubmit={handleCreatePost}>
                <div className="flex items-start gap-3">
                    <Avatar
                        src={avatarSrc}
                        className="w-10 h-10 shrink-0 border border-gray-100 shadow-sm"
                        name={userData?.name}
                    />
                    <div className="flex-1">
                        <textarea
                            className="w-full bg-fb-bg hover:bg-gray-200 focus:bg-white rounded-2xl p-3 outline-none focus:ring-1 focus:ring-fb-blue resize-none transition-all placeholder-fb-text-secondary border-none text-base"
                            rows={body || imagePreview ? "3" : "2"}
                            placeholder={`What's on your mind, ${userData?.name?.split(' ')[0] || 'User'}?`}
                            value={body}
                            onChange={(e) => setBody(e.target.value)}
                        />

                        {imagePreview && (
                            <div className="relative mt-3 rounded-xl overflow-hidden border border-fb-divider bg-fb-bg flex justify-center group">
                                <img src={imagePreview} alt="Preview" className="w-full max-h-96 object-contain" />
                                <button
                                    type="button"
                                    onClick={clearImage}
                                    className="absolute top-2 right-2 bg-gray-900/60 text-white rounded-full p-2 opacity-0 group-hover:opacity-100 hover:bg-black transition-all backdrop-blur-sm"
                                >
                                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                                        <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
                                    </svg>
                                </button>
                            </div>
                        )}

                        {error && (
                            <div className="text-red-500 text-sm mt-3 bg-red-50 p-2 rounded-lg border border-red-100 animate-fb-fade-in">
                                {error}
                            </div>
                        )}

                        <div className="flex items-center justify-between mt-3 pt-3 border-t border-fb-divider">
                            <button
                                type="button"
                                onClick={() => fileInputRef.current?.click()}
                                className="flex items-center gap-2 px-3 py-2 hover:bg-fb-bg text-fb-text-secondary rounded-lg transition-colors group"
                            >
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-fb-success" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                                </svg>
                                <span className="font-semibold text-sm">Photo/video</span>
                                <input
                                    type="file"
                                    accept="image/*"
                                    className="hidden"
                                    ref={fileInputRef}
                                    onChange={handleImageChange}
                                />
                            </button>

                            <Button
                                type="submit"
                                isLoading={isLoading}
                                disabled={!body.trim() && !image}
                                className={`font-bold px-8 h-[36px] ${!body.trim() && !image ? 'bg-gray-200 text-gray-500' : 'bg-fb-blue text-white hover:bg-fb-blue-hover'}`}
                                size="sm"
                            >
                                Post
                            </Button>
                        </div>
                    </div>
                </div>
            </form>
        </div>
    );
}
