import { configureStore } from "@reduxjs/toolkit";
import registrationFlowReducer from "./features/registration-flow/registrationFlowSlics";

export const makeStore = () => {
  return configureStore({
    reducer: {
      registrationFlow: registrationFlowReducer,
    },
  });
};