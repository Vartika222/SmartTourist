import TouristID from '../abi/TouristID.json';
import TouristLogs from '../abi/TouristLogs.json';

export const addresses = {
  sepolia: {
    TouristID: '0x448750581e7b327E7Db750d23Cf637dc2BAEa3d6',
    TouristLogs: '0x2de613A82F3fbbF8cC03073D587cd5a2af6102F1'
  }
};

export const abis = {
  TouristID: TouristID.abi,
  TouristLogs: TouristLogs.abi
};

export default { addresses, abis };

