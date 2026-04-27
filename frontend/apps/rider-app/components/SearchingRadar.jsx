// import React, { useEffect, useRef } from "react";
// import { View, StyleSheet, Animated } from "react-native";

// export default function SearchingRadar() {
//   const pulseAnim1 = useRef(new Animated.Value(0)).current;
//   const pulseAnim2 = useRef(new Animated.Value(0)).current;

//   useEffect(() => {
//     const startPulse = (anim) => {
//       Animated.loop(
//         Animated.sequence([
//           Animated.timing(anim, {
//             toValue: 1,
//             duration: 2000,
//             useNativeDriver: true,
//           }),
//           Animated.timing(anim, {
//             toValue: 0,
//             duration: 0,
//             useNativeDriver: true,
//           }),
//         ]),
//       ).start();
//     };

//     startPulse(pulseAnim1);

//     // Stagger the second pulse by 1 second for a radar wave effect
//     setTimeout(() => {
//       startPulse(pulseAnim2);
//     }, 1000);
//   }, [pulseAnim1, pulseAnim2]);

//   const createPulseStyle = (anim) => ({
//     transform: [
//       {
//         scale: anim.interpolate({
//           inputRange: [0, 1],
//           outputRange: [0.5, 2], // Grows from small to large
//         }),
//       },
//     ],
//     opacity: anim.interpolate({
//       inputRange: [0, 1],
//       outputRange: [0.8, 0], // Fades out as it grows
//     }),
//   });

//   return (
//     <View style={styles.container}>
//       <Animated.View style={[styles.pulse, createPulseStyle(pulseAnim1)]} />
//       <Animated.View style={[styles.pulse, createPulseStyle(pulseAnim2)]} />
//       {/* Center dot */}
//       <View style={styles.centerDot}>
//         <Text style={styles.icon}>🛺</Text>
//       </View>
//     </View>
//   );
// }

// const styles = StyleSheet.create({
//   container: {
//     height: 150,
//     alignItems: "center",
//     justifyContent: "center",
//     marginVertical: 20,
//   },
//   pulse: {
//     position: "absolute",
//     width: 80,
//     height: 80,
//     borderRadius: 40,
//     backgroundColor: "#ff3366", // Matches your brand color
//   },
//   centerDot: {
//     width: 60,
//     height: 60,
//     borderRadius: 30,
//     backgroundColor: "#22131A",
//     alignItems: "center",
//     justifyContent: "center",
//     borderWidth: 2,
//     borderColor: "#ff3366",
//     elevation: 5,
//     shadowColor: "#000",
//     shadowOffset: { width: 0, height: 2 },
//     shadowOpacity: 0.3,
//     shadowRadius: 3,
//   },
//   icon: {
//     fontSize: 24,
//   },
// });
