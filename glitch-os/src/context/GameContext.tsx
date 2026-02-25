import React, { createContext, useContext, useState, useEffect } from 'react';
import { auth, db } from '../services/firebase';
import { signInWithPopup, GoogleAuthProvider, signOut } from 'firebase/auth';
import { ref, onValue, set, push, get } from 'firebase/database';

interface GameState {
    phase: number;
    inventory: InventoryItem[];
    wallet: number;
    blueprint: InventoryItem[];
    status: 'active' | 'eliminated';
    notifications: Notification[];
    teamId: string;
    missionComplete: boolean;
    marketState: { inflation: number };
    appStates: Record<string, boolean>;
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
    toggleApp: (appId: string, isEnabled: boolean) => void;
    addNotification: (message: string) => void;
    updateWallet: (amount: number) => void;
    addToInventory: (item: InventoryItem) => void;
    setTeamId: (id: string) => void;
    submitRequest: (type: 'funds' | 'item', amount: number | string) => Promise<void>;
    assembleDevice: () => Promise<void>;
    login: () => Promise<void>;
    logout: () => Promise<void>;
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
    const [teamId, setTeamId] = useState(localStorage.getItem('glitch_team_id') || '');

    // Team Data State
    const [wallet, setWallet] = useState(0);
    const [inventory, setInventory] = useState<InventoryItem[]>([]);
    const [blueprint, setBlueprint] = useState<InventoryItem[]>([]);
    const [status, setStatus] = useState<'active' | 'eliminated'>('active');
    const [missionComplete, setMissionComplete] = useState(false);

    const [notifications, setNotifications] = useState<Notification[]>([
        { id: '1', message: 'Welcome to GlitchOS v17.0. Authenticate to proceed.', timestamp: Date.now(), read: false }
    ]);
    const [marketState, setMarketState] = useState({ inflation: 1.0 });

    const [appStates, setAppStates] = useState<Record<string, boolean>>({
        market: true,
        terminal: false,
        defense: false,
        darkweb: true,
        cam: true,
        bank: true
    });

    // Google Login Logic
    const login = async () => {
        const provider = new GoogleAuthProvider();
        try {
            const result = await signInWithPopup(auth, provider);
            const user = result.user;

            if (!user.email?.endsWith('@vitbhopal.ac.in')) {
                alert('ACCESS DENIED: Must use @vitbhopal.ac.in email');
                await signOut(auth);
                return;
            }

            // Check Whitelist
            const safeEmail = user.email.replace(/\./g, ',');
            console.log("Checking Whitelist for:", safeEmail); // Debug Log
            const whitelistRef = ref(db, `whitelist/${safeEmail}`);
            const snapshot = await get(whitelistRef);

            if (snapshot.exists()) {
                const data = snapshot.val();
                setTeamIdHandler(data.teamId);
                // The useEffect will pick up the new teamId and load data
            } else {
                alert('ACCESS DENIED: You are not registered in the system.');
                await signOut(auth);
            }
        } catch (error) {
            console.error("Login Failed", error);
            alert("Login Failed: " + error);
        }
    };

    const logout = async () => {
        try {
            await signOut(auth);
            localStorage.removeItem('glitch_team_id');
            setTeamId('');
            window.location.reload(); // Force full reload to clear all states
        } catch (error) {
            console.error("Logout Failed", error);
        }
    };

    // Simulate WebSocket / Firebase Subscription
    useEffect(() => {
        // App States Listener
        const appsRef = ref(db, 'system/appStates');
        const unsubscribeApps = onValue(appsRef, (snapshot) => {
            const data = snapshot.val();
            if (data) {
                setAppStates(prev => ({ ...prev, ...data }));
            }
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
        let unsubscribeTeam = () => { };

        // 4. Market State Listener
        const marketRef = ref(db, 'system/market');
        const unsubscribeMarket = onValue(marketRef, (snapshot) => {
            const data = snapshot.val();
            if (data && data.inflation !== undefined) {
                setMarketState(data);
            } else {
                setMarketState({ inflation: 1.0 });
            }
        });

        if (teamId) {
            const teamRef = ref(db, `teams/${teamId}`);
            unsubscribeTeam = onValue(teamRef, (snapshot) => {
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
                }
            });
        }

        return () => {
            unsubscribeApps();
            unsubscribeNotif();
            unsubscribeMarket();
            unsubscribeTeam();
        };
    }, [teamId]);

    const toggleApp = (appId: string, isEnabled: boolean) => {
        set(ref(db, `system/appStates/${appId}`), isEnabled);
        addNotification(`SYSTEM UPDATE: ${appId.toUpperCase()} App is now ${isEnabled ? 'ONLINE' : 'OFFLINE'}.`);
    };

    const addNotification = (message: string) => {
        const newNotif = { message, timestamp: Date.now(), read: false };
        push(ref(db, 'system/notifications'), newNotif);
    };

    // Updates Firebase directly. The listener above will update the local state.
    const updateWallet = (amount: number) => {
        if (!teamId) return;
        const newAmount = wallet + amount;
        set(ref(db, `teams/${teamId}/wallet`), newAmount);
    };

    const addToInventory = (newItem: InventoryItem) => {
        if (!teamId) return;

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
        if (!teamId) return;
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
        if (!teamId) return;
        await set(ref(db, `teams/${teamId}/missionComplete`), true);
        addNotification(`MISSION SUCCESS: ${teamId} has assembled the device.`);
    };

    return (
        <GameContext.Provider value={{
            phase: 1, // Legacy stub if needed
            appStates,
            inventory,
            wallet,
            blueprint,
            status,
            missionComplete,
            notifications,
            marketState,
            teamId,
            toggleApp,
            addNotification,
            updateWallet,
            addToInventory,
            submitRequest,
            assembleDevice,
            login,
            logout,
            setTeamId: setTeamIdHandler
        }}>
            {children}
        </GameContext.Provider>
    );
};
