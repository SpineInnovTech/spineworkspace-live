"use client";

import { createAsyncThunk, createSlice, type PayloadAction } from "@reduxjs/toolkit";
import type { RootState } from "../store";
import { IntegrationConnection, Capability } from "./types";

interface FetchConnectionsResponse {
  connections: IntegrationConnection[];
  categorized: Record<string, IntegrationConnection[]>;
  total: number;
}

interface FetchCapabilitiesResponse {
  capabilities: Capability[];
  categorized: Record<string, Capability[]>;
  total: number;
}

export const fetchConnections = createAsyncThunk<
  FetchConnectionsResponse,
  void,
  { state: RootState }
>(
  "integrations/fetchConnections",
  async (_, { rejectWithValue }) => {
    try {
      const response = await fetch("/api/integrations/connections");
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      const data = await response.json<FetchConnectionsResponse>();
      return data;
    } catch (error) {
      return rejectWithValue(error instanceof Error ? error.message : "Failed to fetch connections");
    }
  }
);

export const fetchCapabilities = createAsyncThunk<
  FetchCapabilitiesResponse,
  void,
  { state: RootState }
>(
  "integrations/fetchCapabilities",
  async (_, { rejectWithValue }) => {
    try {
      const response = await fetch("/api/integrations/capabilities");
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      const data = await response.json<FetchCapabilitiesResponse>();
      return data;
    } catch (error) {
      return rejectWithValue(error instanceof Error ? error.message : "Failed to fetch capabilities");
    }
  }
);

interface IntegrationState {
  connections: IntegrationConnection[];
  capabilities: Capability[];
  loading: boolean;
  error: string | null;
  filter: {
    status?: string;
    category?: string;
  };
}

const initialState: IntegrationState = {
  connections: [],
  capabilities: [],
  loading: false,
  error: null,
  filter: {},
};

export const integrationsSlice = createSlice({
  name: "integrations",
  initialState,
  reducers: {
    setFilter: (state, action: PayloadAction<{ status?: string; category?: string }>) => {
      state.filter = action.payload;
    },
    resetFilter: (state) => {
      state.filter = {};
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchConnections.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchConnections.fulfilled, (state, action) => {
        state.loading = false;
        state.connections = action.payload.connections;
        state.error = null;
      })
      .addCase(fetchConnections.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      .addCase(fetchCapabilities.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchCapabilities.fulfilled, (state, action) => {
        state.loading = false;
        state.capabilities = action.payload.capabilities;
        state.error = null;
      })
      .addCase(fetchCapabilities.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });
  },
});

export const { setFilter, resetFilter } = integrationsSlice.actions;

export const selectIntegrationsState = (state: RootState) => state.integrations;

export default integrationsSlice.reducer;
