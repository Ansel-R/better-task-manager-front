"use client";

import { Board, getBoardIdRequest, getBoardRequest } from '../lib/api/board';
import { Newboard } from '../components/ui/new-board';
import { User, getUserByIdRequest, parseJwt } from '../lib/api/user';
import { getCookie } from '../lib/utils';

import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";

type BoardContextType = {
  selectedBoard: Board | null;
  updateSelectedBoard: (selectedBoard: Board) => void;
  reloadSelectedBoard: () => void;
  boards: Board[];
  fetchBoards: () => void;
  currentUser: User | null;
  fetchCurrentUser: () => Promise<void>;
};

const BoardContext = createContext<BoardContextType | undefined>(undefined);

type BoardProviderProps = {
  children: ReactNode;
};

export function BoardProvider({ children }: BoardProviderProps) {
  const [selectedBoard, setSelectedBoard] = useState<Board | null>(null);
  const [boards, setBoards] = useState<Board[]>([]);
  const [currentUser, setCurrentUser] = useState<User | null>(null);

  async function fetchCurrentUser() {
    const token = getCookie("auth_token");
    if (!token) return;
    const payload = parseJwt(token);
    if (payload?.sub) {
      const user = await getUserByIdRequest(payload.sub);
      if (user) {
        setCurrentUser(user);
      } else if (payload.email) {
        setCurrentUser({
          id: payload.sub,
          name: payload.email.split("@")[0],
          email: payload.email,
        });
      }
    }
  }

  useEffect(() => {
    fetchBoards();
    fetchCurrentUser();
  }, []);

  async function fetchBoards(){
      const data = await getBoardRequest();
      setBoards(data)
    
      if (!selectedBoard) {
    setSelectedBoard(data[0]);
  }

  }


  function updateSelectedBoard(selectedBoard: Board) {
    setSelectedBoard(selectedBoard);
  }

  async function reloadSelectedBoard(){
    const board = await getBoardIdRequest(selectedBoard?.id || 0);
    updateSelectedBoard(board);
  };

  return (
    <BoardContext.Provider
      value={{
        selectedBoard,
        updateSelectedBoard,
        reloadSelectedBoard,
        boards,
        fetchBoards,
        currentUser,
        fetchCurrentUser,
      }}
    >
      {children}
    </BoardContext.Provider>
  );
}

export function useBoard() {
  const context = useContext(BoardContext);

  if (context === undefined) {
    throw new Error(
      "useBoard debe utilizarse dentro de un UserProvider",
    );
  }

  return context;
}