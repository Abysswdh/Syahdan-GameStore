export type UserRole = "player" | "admin";
export type OrderStatus = "Pending" | "Paid" | "Completed" | "Cancelled";
export type PaymentMethod = "QRIS" | "Transfer" | "E-Wallet" | "Credit Card";
export type PaymentStatus = "Pending" | "Paid" | "Failed" | "Refunded";
export type FriendshipStatus = "pending" | "accepted" | "blocked";
export type PictureType = "cover" | "banner" | "screenshot";

export interface User {
  user_id: number;
  auth_user_id: string;
  username: string;
  avatar_url: string | null;
  joined_at: string;
}

export interface Role {
  role_id: number;
  role_name: UserRole;
}

export interface UserRoleEntry {
  user_id: number;
  role_id: number;
  assigned_at: string;
  role?: Role | null;
}

export interface PublicProfile {
  user_id: number;
  username: string;
  avatar_url: string | null;
  joined_at: string;
}

export interface Developer {
  developer_id: number;
  developer_name: string;
}

export interface Publisher {
  publisher_id: number;
  publisher_name: string;
}

export interface Genre {
  genre_id: number;
  genre_name: string;
}

export interface Game {
  game_id: number;
  publisher_id: number;
  developer_id: number;
  game_name: string;
  description: string | null;
  release_date: string | null;
  price: number;
  is_active: boolean;
}

export interface GameGenre {
  game_id: number;
  genre_id: number;
}

export interface GameRating {
  game_id: number;
  review_count: number;
  positive_count: number;
  positive_percent: number | null;
}

export interface GameSalesView {
  game_id: number;
  sales_count: number;
}

export interface GamePicture {
  picture_id: number;
  game_id: number;
  picture_url: string;
  picture_type: PictureType | string;
  is_primary: boolean;
}

export interface GameWithDetails extends Game {
  developer?: Developer | null;
  publisher?: Publisher | null;
  genres?: Genre[];
  rating?: GameRating | null;
  pictures?: GamePicture[];
}

export interface Cart {
  cart_id: number;
  user_id: number;
  created_at: string;
}

export interface CartItem {
  cart_id: number;
  game_id: number;
  added_at: string;
  game?: GameWithDetails | null;
}

export interface Order {
  order_id: number;
  user_id: number;
  ordered_at: string;
  order_status: OrderStatus;
}

export interface OrderItem {
  order_id: number;
  game_id: number;
  price_at_purchase: number;
  game?: GameWithDetails | null;
}

export interface Payment {
  payment_id: number;
  order_id: number;
  payment_method: PaymentMethod;
  amount: number;
  payment_status: PaymentStatus;
  transaction_reference: string | null;
  paid_at: string | null;
}

export interface OrderTotalView {
  order_id: number;
  user_id: number;
  order_status: OrderStatus;
  total_amount: number;
  item_count: number;
}

export interface LibraryEntry {
  user_id: number;
  game_id: number;
  order_id: number | null;
  acquired_at: string;
  game?: GameWithDetails | null;
}

export interface Review {
  review_id: number;
  user_id: number;
  game_id: number;
  is_recommended: boolean;
  comment: string | null;
  created_at: string;
  author?: PublicProfile | null;
}

export interface WishlistEntry {
  user_id: number;
  game_id: number;
  added_at: string;
  game?: GameWithDetails | null;
}

export interface Friendship {
  requester_id: number;
  addressee_id: number;
  status: FriendshipStatus;
  created_at: string;
  requester?: PublicProfile | null;
  addressee?: PublicProfile | null;
}

export interface PlayerStatsView {
  user_id: number;
  username: string;
  game_count: number;
  friends_count: number;
}

export interface DeveloperStatsView {
  developer_id: number;
  developer_name: string;
  game_count: number;
}

export interface PublisherStatsView {
  publisher_id: number;
  publisher_name: string;
  game_count: number;
}
