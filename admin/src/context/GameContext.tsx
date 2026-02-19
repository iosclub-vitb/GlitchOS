import React, { createContext, useContext, useState, useEffect } from 'react';
import { auth, db } from '../services/firebase';
import { signInAnonymously } from 'firebase/auth';
import { ref, onValue, set, push } from 'firebase/database';

interface GameState {
    phase: number;
    inventory: InventoryItem[];
    wallet: number;
    blueprint: InventoryItem[];
    status: 'active' | 'eliminated';
    notifications: Notification[];
    teamId: string;
    missionComplete: boolean;
}

interface InventoryItem {
    id: string;
    name: string;
    count: number;
    icon: string;
}

interface Notification {
    id: string;
    message: string;
    timestamp: number;
    read: boolean;
}

interface GameContextType extends GameState {
    unlockPhase: (phase: number) => void;
    addNotification: (message: string) => void;
    updateWallet: (amount: number) => void;
    addToInventory: (item: InventoryItem) => void;
    setTeamId: (id: string) => void;
    submitRequest: (type: 'funds' | 'item', amount: number | string) => Promise<void>;
    assembleDevice: () => Promise<void>;
}

const GameContext = createContext<GameContextType | undefined>(undefined);

export const useGame = () => {
    const context = useContext(GameContext);
    if (!context) {
        throw new Error('useGame must be used within a GameProvider');
    }
    return context;
};

export const GameProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    // Initial State using Local Storage or Default
    const [phase, setPhase] = useState(1);
    const [teamId, setTeamId] = useState(localStorage.getItem('glitch_team_id') || 'ALPHA_SQUAD_01');

    // Team Data State
    const [wallet, setWallet] = useState(500);
    const [inventory, setInventory] = useState<InventoryItem[]>([]);
    const [blueprint, setBlueprint] = useState<InventoryItem[]>([]);
    const [status, setStatus] = useState<'active' | 'eliminated'>('active');
    const [missionComplete, setMissionComplete] = useState(false);

    const [notifications, setNotifications] = useState<Notification[]>([
        { id: '1', message: 'Welcome to GlitchOS v17.0. Await instructions.', timestamp: Date.now(), read: false }
    ]);

    // Simulate WebSocket / Firebase Subscription
    useEffect(() => {
        // Authenticate
        signInAnonymously(auth).catch((error) => console.error('Auth Error:', error));

        // 1. System Phase Listener
        const phaseRef = ref(db, 'system/phase');
        const unsubscribePhase = onValue(phaseRef, (snapshot) => {
            const data = snapshot.val();
            if (data) setPhase(data);
        });

        // 2. System Notifications Listener
        const notifRef = ref(db, 'system/notifications');
        const unsubscribeNotif = onValue(notifRef, (snapshot) => {
            const data = snapshot.val();
            if (data) {
                const loadedNotifs = Object.entries(data).map(([key, val]: [string, any]) => ({
                    id: key,
                    ...val
                })).reverse();
                setNotifications(loadedNotifs);
            }
        });

        // 3. Team Data Listener (Real-time Wallet/Inventory/Status)
        const teamRef = ref(db, `teams/${teamId}`);
        const unsubscribeTeam = onValue(teamRef, (snapshot) => {
            const data = snapshot.val();
            if (data) {
                if (data.wallet !== undefined) setWallet(data.wallet);
                if (data.status) setStatus(data.status);

                // Parse Inventory (stored as object in FB, convert to array)
                if (data.inventory) {
                    const invArray = Object.values(data.inventory) as InventoryItem[];
                    setInventory(invArray);
                } else {
                    setInventory([]);
                }

                if (data.missionComplete) setMissionComplete(data.missionComplete);

                // Parse Blueprint
                if (data.blueprint) {
                    const bpArray = Object.values(data.blueprint) as InventoryItem[];
                    setBlueprint(bpArray);
                }
            } else {
                // Initialize Team if not exists (Optional, or wait for Admin to init)
                // For now, we just keep local defaults if FB is empty
            }
        });

        return () => {
            unsubscribePhase();
            unsubscribeNotif();
            unsubscribeTeam();
        };
    }, [teamId]);

    const unlockPhase = (newPhase: number) => {
        set(ref(db, 'system/phase'), newPhase);
        addNotification(`SYSTEM UPDATE: Phase ${newPhase} Unlocked.`);
    };

    const addNotification = (message: string) => {
        const newNotif = { message, timestamp: Date.now(), read: false };
        push(ref(db, 'system/notifications'), newNotif);
    };

    // Updates Firebase directly. The listener above will update the local state.
    const updateWallet = (amount: number) => {
        const newAmount = wallet + amount;
        set(ref(db, `teams/${teamId}/wallet`), newAmount);
    };

    const addToInventory = (newItem: InventoryItem) => {
        // We need to read current state to update safely, or trust local state. 
        // For simplicity/speed in this context, we use the local 'inventory' state to calculate the new state and push it.
        // In a high-concurrency real app, we'd use a transaction.

        const existingItem = inventory.find(i => i.id === newItem.id);
        const updatedCount = existingItem ? existingItem.count + newItem.count : newItem.count;

        // In Firebase, we'll store items by ID key to make updates easier: teams/teamId/inventory/itemId
        set(ref(db, `teams/${teamId}/inventory/${newItem.id}`), {
            ...newItem, // Ensure we save name/icon if new
            count: updatedCount
        });
    };

    // Helper to switch teams (for testing)
    const setTeamIdHandler = (id: string) => {
        localStorage.setItem('glitch_team_id', id);
        setTeamId(id);
    };

    const submitRequest = async (type: 'funds' | 'item', amount: number | string) => {
        const newRequest = {
            teamId,
            type,
            amount, // Item ID or Money Amount
            status: 'pending',
            timestamp: Date.now()
        };
        await push(ref(db, 'requests'), newRequest);
    };

    const assembleDevice = async () => {
        // Validation Logic could go here, but we'll assume UI handles the check or we double check:
        // const isComplete = blueprint.every(req => (inventory.find(i => i.id === req.id)?.count || 0) >= req.count);
        // if (!isComplete) return;

        await set(ref(db, `teams/${teamId}/missionComplete`), true);
        addNotification(`MISSION SUCCESS: ${teamId} has assembled the device.`);
    };

    return (
        <GameContext.Provider value={{
            phase,
            inventory,
            wallet,
            blueprint,
            status,
            missionComplete,
            notifications,
            teamId,
            unlockPhase,
            addNotification,
            updateWallet,
            addToInventory,
            submitRequest,
            assembleDevice,
            setTeamId: setTeamIdHandler
        }}>
            {children}
        </GameContext.Provider>
    );
};
