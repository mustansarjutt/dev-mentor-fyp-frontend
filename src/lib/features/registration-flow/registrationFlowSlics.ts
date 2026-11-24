import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import type { RegistrationState, Role } from "@/types/auth";

const initialState: RegistrationState = {
  role: null,
  email: null,
};

const registrationFlowSlice = createSlice({
  name: "registrationFlow",
  initialState,
  reducers: {
    setRole: (state, action: PayloadAction<Role>) => {
      state.role = action.payload;
      state.email = null;
    },
    setEmail: (state, action: PayloadAction<string>) => {
      state.email = action.payload;
    },
    clearEmail: (state, action: PayloadAction<string>) => {
      if (state.email === action.payload) state.email = null;
    },
    clearState: (state) => {
      state.role = null;
      state.email = null;
    }
  }
});

export const { setRole, setEmail, clearEmail, clearState } = registrationFlowSlice.actions;
export default registrationFlowSlice.reducer;
