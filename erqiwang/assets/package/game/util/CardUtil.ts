export class CardUtil {
    //计算麻将玩家位置
    public static calculatePlayerSeat(mySeatId: number, playerSeatId: number): number {
        const seatDifference = (playerSeatId - mySeatId + 4) % 4;
        return seatDifference;
    }

    //计算麻将玩家位置
    public static calculatePlayerSeatByDifference(mySeatId: number, seatDifference: number): number {
        let playerSeatId = (mySeatId + seatDifference - 1) % 4 + 1;
        return playerSeatId;
    }

    // public static sortPlayersBySeatId(playerList: any[], mySeatId: number): any[] {
    //     const sortedPlayers: any[] = [];
    //     const myPlayer = playerList.find((player) => player.seatId === mySeatId);
      
    //     if (myPlayer) {
    //       sortedPlayers.push(myPlayer);
      
    //       for (let i = 1; i <= 3; i++) {
    //           const player = playerList.find((p) => (p.seatId - mySeatId + 4) % 4 === i);
    //           if (player) {
    //             sortedPlayers.push(player);
    //           }
    //       }
    //     }
    //     return sortedPlayers;
    // } 
}


