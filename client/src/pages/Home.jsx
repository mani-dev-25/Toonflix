import React from 'react';
import Hero from '../components/Hero';
import CartoonRow from '../components/CartoonRow';

const Home = () => {
  return (
    <div className="pb-5">
      <Hero />
      <div className="position-relative z-3" style={{ marginTop: '-60px' }}>
        <CartoonRow title="Trending Now" isLarge={true} fetchUrl="http://localhost:5000/api/cartoons/trending" />
      </div>
      <CartoonRow title="All Uploads" fetchUrl="http://localhost:5000/api/cartoons" />
      <CartoonRow title="Kids & Family Favorites" fetchUrl="http://localhost:5000/api/cartoons?ageRating=All" />
      <CartoonRow title="Anime Action" fetchUrl="http://localhost:5000/api/cartoons?genre=Anime" />
      <CartoonRow title="Comedy Cartoons" fetchUrl="http://localhost:5000/api/cartoons?mood=Comedy" />
    </div>
  );
};

export default Home;
