import React from 'react';
import renderer from 'react-test-renderer';
import QuoteCard from '../QuoteCard';

it('renders QuoteCard snapshot', ()=>{
  const tree = renderer.create(<QuoteCard quote={{text:'Test quote', author:'Tester'}} />).toJSON();
  expect(tree).toMatchSnapshot();
});
