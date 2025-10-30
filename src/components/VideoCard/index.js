import React, { useRef, useEffect, useState } from "react";
import { useDrag } from "react-dnd";
import DNDType from "@/constants/DNDType";
import ElementType from "@/constants/ElementType";
import { Element, VideoInfo } from "@/models/Element";
import { Player, ControlBar } from "video-react";
import _ from "lodash";
import "./videocard.css";

const VideoCard = ({
  info,
  cleanInterationLayer,
  displayResourceTargetArea,
  addElement,
  updateScene,
}) => {
  const videoPlayerRef = useRef(null);
  const [videoElement, setVideoElement] = useState(null);
  const [position, setPosition] = useState({ x: 240, y: 100 });

  // 初始化视频元素引用
  useEffect(() => {
    if (
      videoPlayerRef.current &&
      videoPlayerRef.current.video &&
      videoPlayerRef.current.video.video
    ) {
      const video = videoPlayerRef.current.video.video;
      setVideoElement(video);

      // 复制原始 info 对象，避免直接修改 props
      const updatedInfo = { ...info, videoElement: video };
      // 这里可以根据需要处理更新后的 info
    }
  }, [info]);

  // 使用 useDrag hook 替代 DragSource HOC
  const [{ isDragging }, drag] = useDrag(() => ({
    type: DNDType.DND_VIDEO,
    item: () => {
      // 开始拖拽时的处理
      cleanInterationLayer(true);
      displayResourceTargetArea(true);
      return info;
    },
    end: (item, monitor) => {
      // 结束拖拽时的处理
      displayResourceTargetArea(false);
      const dropResult = monitor.getDropResult();

      if (dropResult && dropResult.target === "canvas" && videoElement) {
        handleDrop(item, dropResult);
      }
    },
    collect: (monitor) => ({
      isDragging: monitor.isDragging(),
    }),
  }));

  // 处理拖拽放置逻辑
  const handleDrop = (item, dropResult) => {
    try {
      // 获取鼠标位置和画布信息
      const e = window.event;
      if (!e) return;

      const canvas = document.getElementsByTagName("canvas")[0];
      if (!canvas) return;

      const pos = canvas.getBoundingClientRect();
      const scale = pos.height / 450;

      // 计算放置位置
      let x = 240; // 默认位置
      let y = 100;

      if (Number(e.clientX) - Number(pos.left) > 0) {
        x = Number(e.clientX) - Number(pos.left) - videoElement.clientWidth / 2;
        y = Number(e.clientY) - Number(pos.top) - videoElement.clientHeight / 2;
      }

      setPosition({ x, y });

      // 添加视频元素到场景
      const newScene = _.cloneDeep(dropResult.currentScene);
      const newVideo = new VideoInfo(
        item.id,
        item.name,
        item.src,
        videoElement.duration,
        x / scale,
        y / scale,
        videoElement.clientWidth,
        videoElement.clientHeight,
        0
      );

      const newElement = new Element(ElementType.VIDEO, newVideo);
      newElement.duration(videoElement.duration);
      newScene.addElement(newElement);

      // 添加视频资源到视频列表
      const videoResource = {
        id: newElement.id(),
        element: videoElement,
      };
      newScene.addVideoTag(videoResource);

      addElement(newElement);
      updateScene(dropResult.sceneIndex, newScene);
    } catch (error) {
      console.error("Error handling video drop:", error);
    }
  };

  return (
    <div
      ref={drag}
      className="videocard"
      align="center"
      style={{
        opacity: isDragging ? 0.5 : 1,
        cursor: "move",
      }}
    >
      <p
        style={{
          textOverflow: "ellipsis",
          width: "80%",
          overflow: "hidden",
        }}
      >
        {info.name}
      </p>
      <Player
        ref={videoPlayerRef}
        preload={"auto"}
        style={{ maxWidth: "100%" }}
      >
        <source src={info.src} />
        <ControlBar disableCompletely={true} />
      </Player>
    </div>
  );
};

export default VideoCard;
