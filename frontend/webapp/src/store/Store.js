import { configureStore, combineReducers } from '@reduxjs/toolkit';
import storage from 'redux-persist/lib/storage';
import storageSession from 'redux-persist/lib/storage/session'
import { persistReducer } from 'redux-persist';
import userSlice from './UserSlice';

const persistConfig = {
  key: 'root',
  storage: storageSession, // use 'storage' for local storage and 'storageSession' for session
};

const rootReducer = combineReducers({
  user: userSlice,
});

const persistedReducer = persistReducer(persistConfig, rootReducer);

const store = configureStore({
  reducer: persistedReducer,
});

export default store;