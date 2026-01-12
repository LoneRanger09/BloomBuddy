import React from "react";
import { useNavigate } from "react-router-dom";
import moonImg from "../assets/icons/moon.png";
import flowerImg from "../assets/icons/flower.png";

function Welcome() {
  const navigate = useNavigate();

  return (
    <div className="relative h-screen flex flex-col justify-between items-center overflow-hidden px-6 py-8">
      

      {/* Main content container */}
      <div className="relative z-20 flex-1 flex flex-col justify-center items-center w-full max-w-md">
        
        {/* Moon above title */}
        <div className="mb-6">
          <img 
            src={moonImg} 
            alt="Moon" 
            className="w-20 h-20 drop-shadow-lg mx-auto animate-bounce"
            style={{animationDuration: '3s'}}
          />
        </div>

        <div className="flex w-auto h-auto">
        {/* Title */}
        <h1 className="text-4xl font-bold text-center" 
            style={{
              color: '#B485C8',
              textShadow: '0 2px 10px rgba(255,255,255,0.5)',
            }}>
          Hiiiii! I'm BloomBuddy
        </h1> 
         <img 
            src={flowerImg} 
            alt="Flower" 
            className="w-[60px] h-[60px] drop-shadow-lg mx-auto"
          />
</div>
        
        {/* Subtitle */}
        <p className="text-xl text-center"
           style={{
             color: '#B485C8',
             textShadow: '0 1px 5px rgba(255,255,255,0.3)'
           }}>
          I'll take care of you 💖
        </p>

        {/* Button */}
        <button 
          onClick={() => navigate("/home")}
          className="text-6xl text-white rounded-full shadow-xl transform transition-all duration-300 hover:scale-105"
          style={{
            width: '180px',
            height: '40px',
            fontSize: '24px',
            color: '#fff',
            background: 'linear-gradient(135deg, #C89FD8 0%, #F5B4C8 100%)',
            boxShadow: '0 8px 20px rgba(200, 159, 216, 0.4)',
            border: '2px solid rgba(255,255,255,0.3)'
          }}
        >
          Let's start
        </button>
      </div>

    </div>
  );
}

export default Welcome;
